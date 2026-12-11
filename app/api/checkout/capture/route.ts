import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { captureRequestSchema, type CaptureResult, type CheckoutError } from "@/lib/checkout";
import { SELLER } from "@/lib/legal";
import { sendEmail, type EmailAttachment } from "@/lib/server/email";
import { createInvoicePdf } from "@/lib/server/invoicePdf";
import { isInvoiceStoreConfigured, nextInvoiceNumber, redis } from "@/lib/server/invoiceNumber";
import { summarizeOrder } from "@/lib/server/order";
import { customerOrderEmail, ownerOrderEmail } from "@/lib/server/orderEmails";
import { PayPalError, captureOrder, getOrder, isPayPalConfigured } from "@/lib/server/paypal";

// "Zahlungspflichtig bestellen": checks the approved PayPal order against our prices,
// captures the payment, takes the next invoice number and emails the order
// confirmation with invoice, AGB and Widerrufsbelehrung to the customer and a copy to us.
//
// Environment variables: see lib/server/paypal.ts, lib/server/email.ts,
// lib/server/invoiceNumber.ts and lib/server/invoicePdf.ts. Optional:
//   ORDER_NOTIFY_TO   where our copy goes (default: adamasoaps@gmail.com)

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

const NOTIFY_TO = process.env.ORDER_NOTIFY_TO || SELLER.email;
const ORDER_KEY_TTL = 60 * 60 * 24 * 90; // 90 days

const fail = (error: CheckoutError, status: number) => NextResponse.json({ error }, { status });

const legalFiles = {
  de: ["AGB_Adama_Soaps.pdf", "Widerrufsbelehrung_Adama_Soaps.pdf"],
  en: ["Terms_Adama_Soaps.pdf", "Right_of_withdrawal_Adama_Soaps.pdf"],
};

async function legalAttachments(locale: "de" | "en"): Promise<EmailAttachment[]> {
  const dir = path.join(process.cwd(), "lib/server/assets/legal");
  return Promise.all(
    legalFiles[locale].map(async (filename) => ({ filename, content: await readFile(path.join(dir, filename)) })),
  );
}

export async function POST(request: Request) {
  const parsed = captureRequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail("invalid", 400);
  if (!isPayPalConfigured()) return fail("not_configured", 503);
  const { orderId, locale } = parsed.data;
  const useStore = isInvoiceStoreConfigured();
  const orderKey = `order:${orderId}`;

  let summary;
  try {
    summary = summarizeOrder(await getOrder(orderId));
  } catch (err) {
    if (err instanceof PayPalError && (err.status === 404 || err.status === 403)) return fail("not_found", 404);
    console.error("[checkout] get order failed", err);
    return fail("failed", 502);
  }

  // Already ordered (e.g. the button was clicked twice): don't send anything again.
  if (summary.status === "COMPLETED") {
    const stored = useStore ? await redis<string | null>("GET", orderKey).catch(() => null) : null;
    const result: CaptureResult = {
      invoiceNumber: stored && stored !== "processing" ? stored : null,
      email: summary.email,
      alreadyCompleted: true,
    };
    return NextResponse.json(result);
  }
  if (summary.status !== "APPROVED") return fail("not_approved", 409);
  if (!summary.amountsMatch) {
    console.error("[checkout] amounts do not match our prices", { orderId });
    return fail("mismatch", 409);
  }
  if (!summary.shipsToGermany) return fail("country", 409);

  // Take the payment.
  let paymentId = "";
  let captureStatus = "";
  try {
    const captured = await captureOrder(orderId);
    const capture = captured.purchase_units[0]?.payments?.captures?.[0];
    paymentId = capture?.id ?? "";
    captureStatus = capture?.status ?? captured.status;
    if (!capture || !["COMPLETED", "PENDING"].includes(capture.status)) {
      console.error("[checkout] capture not completed", { orderId, status: captureStatus });
      return fail("declined", 402);
    }
  } catch (err) {
    if (err instanceof PayPalError && err.status === 422) {
      console.warn("[checkout] capture declined", { orderId, issue: err.issue });
      return fail("declined", 402);
    }
    console.error("[checkout] capture failed", err);
    return fail("failed", 502);
  }

  // From here on the customer has paid: never report an error to them.
  const date = new Date();
  if (useStore) {
    const first = await redis<string | null>("SET", orderKey, "processing", "NX", "EX", ORDER_KEY_TTL).catch(() => "OK");
    if (first !== "OK") {
      const result: CaptureResult = { invoiceNumber: null, email: summary.email, alreadyCompleted: true };
      return NextResponse.json(result);
    }
  }

  let invoiceNumber: string | null = null;
  let invoicePdf: Uint8Array | null = null;
  try {
    if (useStore) {
      invoiceNumber = await nextInvoiceNumber(date);
      invoicePdf = await createInvoicePdf({
        number: invoiceNumber,
        date,
        locale,
        firstName: summary.firstName,
        customer: summary.address ?? { name: summary.payerName, line1: "", postalCode: "", city: "" },
        lines: summary.totals.lines,
        shippingCents: summary.totals.shippingCents,
        totalCents: summary.totals.totalCents,
        paymentId,
      });
      await redis("SET", orderKey, invoiceNumber, "EX", ORDER_KEY_TTL).catch(() => null);
    }
  } catch (err) {
    console.error("[checkout] invoice failed", { orderId, invoiceNumber, err });
    invoicePdf = null;
  }

  const invoiceName = (n: string) => (locale === "de" ? `Rechnung_${n}_Adama_Soaps.pdf` : `Invoice_${n}_Adama_Soaps.pdf`);
  const invoiceAttachment: EmailAttachment[] =
    invoiceNumber && invoicePdf ? [{ filename: invoiceName(invoiceNumber), content: invoicePdf }] : [];
  const numberForEmails = invoiceAttachment.length ? invoiceNumber : null;

  let legal: EmailAttachment[] = [];
  try {
    legal = await legalAttachments(locale);
  } catch (err) {
    console.error("[checkout] legal PDFs missing", err);
  }

  if (summary.email) {
    const mail = customerOrderEmail(summary, { locale, invoiceNumber: numberForEmails, paymentId, date });
    try {
      await sendEmail({
        to: summary.email,
        subject: mail.subject,
        text: mail.text,
        replyTo: SELLER.email,
        attachments: [...invoiceAttachment, ...legal],
      });
    } catch (err) {
      console.error("[checkout] customer email failed", { orderId, err });
    }
  }

  const copy = ownerOrderEmail(summary, { locale, invoiceNumber: numberForEmails, paymentId, captureStatus, date });
  try {
    await sendEmail({
      to: NOTIFY_TO,
      subject: copy.subject,
      text: copy.text,
      replyTo: summary.email || SELLER.email,
      attachments: invoiceAttachment,
    });
  } catch (err) {
    console.error("[checkout] owner email failed", { orderId, err });
  }

  const result: CaptureResult = { invoiceNumber: numberForEmails, email: summary.email };
  return NextResponse.json(result);
}
