import { NextResponse } from "next/server";
import nodemailer, { type Transporter } from "nodemailer";
import { RETURN_ADDRESS, SELLER } from "@/lib/legal";
import { formatOrderDate, withdrawalSchema, type Withdrawal, type WithdrawalReceipt } from "@/lib/withdrawal";

// Online withdrawal function (§ 356a BGB).
// Sends an acknowledgement of receipt to the customer (email 1) and a copy to us
// (email 2) from our own Gmail account. Nothing is stored: the emails are the
// record, and both stay in the Gmail "Sent" folder.
//
// Environment variables (Vercel):
//   GMAIL_APP_PASSWORD    required: a Google app password for adamasoaps@gmail.com
//                         (Google account → Security → 2-Step Verification → App passwords)
//   GMAIL_USER            optional, defaults to adamasoaps@gmail.com
//   WITHDRAWAL_NOTIFY_TO  optional, where our copy goes (default: adamasoaps@gmail.com)
//   SMTP_HOST, SMTP_PORT  optional, default smtp.gmail.com:465 (only for testing)

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const GMAIL_USER = process.env.GMAIL_USER || SELLER.email;
const SMTP_HOST = process.env.SMTP_HOST || "smtp.gmail.com";
const SMTP_PORT = Number(process.env.SMTP_PORT || 465);
const NOTIFY_TO = process.env.WITHDRAWAL_NOTIFY_TO || SELLER.email;

// Simple per-instance rate limit against spam: 5 submissions per IP per 10 minutes.
const RATE_LIMIT = 5;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const hits = new Map<string, number[]>();

function isRateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < RATE_WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > RATE_LIMIT;
}

function berlinTimestamp(date: Date) {
  const time = new Intl.DateTimeFormat("de-DE", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Berlin",
  }).format(date);
  const zone =
    new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Berlin", timeZoneName: "short" })
      .formatToParts(date)
      .find((p) => p.type === "timeZoneName")?.value ?? "";
  // en-GB prints "GMT+1"/"GMT+2" for Berlin; name them CET/CEST.
  const zoneName = zone === "GMT+2" || zone === "CEST" ? "CEST" : "CET";
  return {
    de: {
      date: new Intl.DateTimeFormat("de-DE", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        timeZone: "Europe/Berlin",
      }).format(date),
      time,
    },
    en: {
      date: new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "Europe/Berlin",
      }).format(date),
      time: `${time} (${zoneName})`,
    },
    iso: date.toISOString(),
  };
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

function textToHtml(text: string) {
  return `<div style="font-family:Georgia,serif;font-size:15px;line-height:1.6;color:#29291F;white-space:pre-wrap">${escapeHtml(text)}</div>`;
}

function customerEmail(w: Withdrawal, ts: ReturnType<typeof berlinTimestamp>) {
  const seller = `${SELLER.name} · ${SELLER.street} · ${SELLER.postcode} ${SELLER.city.de} · ${SELLER.email}`;
  if (w.locale === "de") {
    return {
      subject: "Eingangsbestätigung Ihres Widerrufs – Adama Soaps",
      text: [
        `Hallo ${w.name},`,
        "",
        `wir bestätigen den Eingang Ihres Widerrufs am ${ts.de.date} um ${ts.de.time} Uhr.`,
        "",
        "Inhalt Ihrer Widerrufserklärung:",
        `„Hiermit widerrufe ich den mit der ${SELLER.name} geschlossenen Vertrag.“`,
        `– Name: ${w.name}`,
        `– E-Mail: ${w.email}`,
        `– Bestellnummer / PayPal-Transaktionscode: ${w.orderRef ?? "–"}`,
        `– Bestelldatum: ${formatOrderDate(w.orderDate, "de")}`,
        `– Widerrufene Produkte: ${w.items ?? "gesamte Bestellung"}`,
        `– Nachricht: ${w.message ?? "–"}`,
        "",
        `Bitte senden Sie die Ware innerhalb von 14 Tagen an: ${SELLER.name}, ${RETURN_ADDRESS.de}. Wir erstatten Ihre Zahlung spätestens 14 Tage nach Eingang Ihres Widerrufs über PayPal; wir können die Erstattung zurückhalten, bis die Ware bei uns eingegangen ist oder Sie den Versand nachgewiesen haben.`,
        "",
        "Viele Grüße",
        "Denise & Yoav – Adama Soaps",
        seller,
      ].join("\n"),
    };
  }
  return {
    subject: "Acknowledgement of your withdrawal – Adama Soaps",
    text: [
      `Hello ${w.name},`,
      "",
      `We confirm that we received your withdrawal on ${ts.en.date} at ${ts.en.time}.`,
      "",
      "Content of your withdrawal:",
      `“I hereby withdraw from the contract concluded with ${SELLER.name}.”`,
      `– Name: ${w.name}`,
      `– Email: ${w.email}`,
      `– Order number / PayPal transaction ID: ${w.orderRef ?? "–"}`,
      `– Order date: ${formatOrderDate(w.orderDate, "en")}`,
      `– Products withdrawn: ${w.items ?? "whole order"}`,
      `– Message: ${w.message ?? "–"}`,
      "",
      `Please return the goods within 14 days to: ${SELLER.name}, ${RETURN_ADDRESS.en}. We will refund your payment via PayPal no later than 14 days after receiving your withdrawal; we may withhold the refund until we have received the goods back or you have provided proof that you have sent them.`,
      "",
      "Best wishes",
      "Denise & Yoav – Adama Soaps",
      seller,
    ].join("\n"),
  };
}

function ownerEmail(w: Withdrawal, ts: ReturnType<typeof berlinTimestamp>) {
  return {
    subject: `Neuer Online-Widerruf: ${w.name} (${ts.de.date}, ${ts.de.time} Uhr)`,
    text: [
      `Über das Formular „Vertrag widerrufen“ ist ein Widerruf eingegangen.`,
      "",
      `Eingang: ${ts.de.date} um ${ts.de.time} Uhr (Europe/Berlin, ${ts.iso})`,
      `Sprache der Seite: ${w.locale.toUpperCase()}`,
      "",
      `– Name: ${w.name}`,
      `– E-Mail: ${w.email}`,
      `– Bestellnummer / PayPal-Transaktionscode: ${w.orderRef ?? "–"}`,
      `– Bestelldatum: ${formatOrderDate(w.orderDate, "de")}`,
      `– Widerrufene Produkte: ${w.items ?? "gesamte Bestellung"}`,
      `– Nachricht: ${w.message ?? "–"}`,
      "",
      "Die Eingangsbestätigung wurde an den Kunden gesendet. Erstattung spätestens 14 Tage nach Eingang über PayPal.",
    ].join("\n"),
  };
}

let transporter: Transporter | null = null;

function getTransporter() {
  const pass = process.env.GMAIL_APP_PASSWORD;
  if (!pass) throw new Error("GMAIL_APP_PASSWORD is not set");
  transporter ??= nodemailer.createTransport({
    host: SMTP_HOST,
    port: SMTP_PORT,
    secure: SMTP_PORT === 465,
    auth: { user: GMAIL_USER, pass },
    connectionTimeout: 10_000,
    socketTimeout: 15_000,
  });
  return transporter;
}

async function sendEmail(to: string, subject: string, text: string, replyTo: string) {
  await getTransporter().sendMail({
    from: { name: "Adama Soaps", address: GMAIL_USER },
    to,
    replyTo,
    subject,
    text,
    html: textToHtml(text),
  });
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (isRateLimited(ip)) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  const parsed = withdrawalSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid", fields: parsed.error.issues.map((i) => i.path.join(".")) },
      { status: 400 },
    );
  }
  const withdrawal = parsed.data;

  // Receipt time is taken on the server, never from the browser.
  const ts = berlinTimestamp(new Date());

  // Email 1: acknowledgement to the customer. Only report success if this was sent.
  const ack = customerEmail(withdrawal, ts);
  try {
    await sendEmail(withdrawal.email, ack.subject, ack.text, SELLER.email);
  } catch (err) {
    console.error("[withdrawal] acknowledgement email failed", err);
    return NextResponse.json({ error: "email_failed" }, { status: 502 });
  }

  // Email 2: our copy. A failure here must not hide the customer's success.
  const copy = ownerEmail(withdrawal, ts);
  try {
    await sendEmail(NOTIFY_TO, copy.subject, copy.text, withdrawal.email);
  } catch (err) {
    console.error("[withdrawal] owner notification failed", { receivedAt: ts.iso, err });
  }

  const receipt: WithdrawalReceipt = {
    receivedDate: ts[withdrawal.locale].date,
    receivedTime: ts[withdrawal.locale].time,
    email: withdrawal.email,
  };
  return NextResponse.json(receipt);
}
