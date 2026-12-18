import { NextResponse } from "next/server";
import { estimateGift, giftAddOns, giftPlans } from "@/data/corporateGifts";
import { SELLER, formatPrice } from "@/lib/legal";
import { MAX_LOGO_BYTES, logoExtension, quoteSchema, type QuoteRequest } from "@/lib/quoteRequest";
import { sendEmail, type EmailAttachment } from "@/lib/server/email";
import { formatOrderDate } from "@/lib/withdrawal";

// Quote requests from the corporate gifts page.
// Sends the request (with the logo) to us and a confirmation to the customer via
// Resend. Nothing is stored: the emails are the record.
//
// Environment variables (Vercel): RESEND_API_KEY (see lib/server/email.ts) and
//   QUOTE_NOTIFY_TO  optional, where requests go (default: adamasoaps@gmail.com)

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NOTIFY_TO = process.env.QUOTE_NOTIFY_TO || SELLER.email;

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

const invalid = (...fields: string[]) => NextResponse.json({ error: "invalid", fields }, { status: 400 });

/** The content must match the file extension. */
function looksLike(ext: string, bytes: Buffer) {
  if (ext === "png") return bytes.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]));
  if (ext === "pdf") return bytes.subarray(0, 1024).includes("%PDF-");
  return /<svg[\s>]/i.test(bytes.toString("utf8"));
}

const otherTypes: Record<string, { de: string; en: string }> = {
  unsure: { de: "Noch unsicher", en: "Not sure yet" },
  wholesale: { de: "Großhandel", en: "Wholesale" },
};

const occasionNames: Record<QuoteRequest["occasion"], string> = {
  christmas: "Weihnachten / Jahresende",
  onboarding: "Onboarding",
  birthdays: "Geburtstage von Mitarbeitenden",
  clients: "Dankeschön an Kunden",
  events: "Event / Konferenz",
  other: "Anderer Anlass",
};

function giftName(type: string, locale: "de" | "en") {
  return (giftPlans.find((p) => p.id === type)?.name ?? otherTypes[type])[locale];
}

function ownerEmail(q: QuoteRequest, hasLogo: boolean) {
  const estimate = estimateGift(q.giftType, q.quantity, q.addOns, q.earlyBird);
  const addOns = giftAddOns.filter((a) => q.addOns.includes(a.id)).map((a) => a.name.de);
  if (q.earlyBird) addOns.push("Frühbucher (Bestätigung bis 30. September)");
  return {
    subject: `Neue Firmenanfrage: ${q.company} – ${q.quantity} × ${giftName(q.giftType, "de")}`,
    text: [
      "Über die Seite „Firmengeschenke“ ist eine Anfrage eingegangen.",
      "",
      `– Firma: ${q.company}`,
      `– Name: ${q.name}`,
      `– E-Mail: ${q.email}`,
      `– Telefon: ${q.phone || "–"}`,
      `– Sprache der Seite: ${q.locale.toUpperCase()}`,
      "",
      `– Geschenk: ${giftName(q.giftType, "de")}`,
      `– Menge: ${q.quantity}`,
      `– Extras: ${addOns.join(", ") || "–"}`,
      `– Anlass: ${occasionNames[q.occasion]}`,
      `– Benötigt bis: ${formatOrderDate(q.neededBy, "de")}`,
      `– Logo: ${hasLogo ? "im Anhang" : "–"}`,
      ...(estimate
        ? [
            "",
            `Richtpreis laut Website: ${formatPrice(estimate.unitCents / 100, "de")} pro Stück, ${formatPrice(estimate.totalCents / 100, "de")} gesamt (Rabatt auf das Set: ${estimate.discountPercent} %).`,
          ]
        : []),
      "",
      "Nachricht:",
      q.message || "–",
      "",
      "Antworten auf diese E-Mail gehen direkt an den Kunden. Versprochen ist ein Angebot innerhalb von 2 Werktagen.",
    ].join("\n"),
  };
}

// Repeats only the chosen gift, not the names or free text, so the form cannot be
// used to send messages to strangers.
function customerEmail(q: QuoteRequest) {
  const signature = [
    "Denise & Yoav – Adama Soaps",
    `${SELLER.name} · ${SELLER.street} · ${SELLER.postcode} ${SELLER.city[q.locale]} · ${SELLER.email}`,
  ];
  if (q.locale === "de") {
    return {
      subject: "Ihre Anfrage bei Adama Soaps",
      text: [
        "Guten Tag,",
        "",
        "vielen Dank für Ihre Anfrage. Wir melden uns innerhalb von 2 Werktagen bei Ihnen.",
        "",
        `– Geschenk: ${giftName(q.giftType, "de")}`,
        `– Menge: ${q.quantity}`,
        `– Benötigt bis: ${formatOrderDate(q.neededBy, "de")}`,
        "",
        "Diese Anfrage ist unverbindlich. Wenn Sie etwas ergänzen möchten, antworten Sie einfach auf diese E-Mail.",
        "",
        "Viele Grüße",
        ...signature,
      ].join("\n"),
    };
  }
  return {
    subject: "Your request to Adama Soaps",
    text: [
      "Hello,",
      "",
      "Thank you for your request. We will get back to you within 2 working days.",
      "",
      `– Gift: ${giftName(q.giftType, "en")}`,
      `– Quantity: ${q.quantity}`,
      `– Needed by: ${formatOrderDate(q.neededBy, "en")}`,
      "",
      "This request is not binding. If you would like to add anything, simply reply to this email.",
      "",
      "Best wishes",
      ...signature,
    ].join("\n"),
  };
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (isRateLimited(ip)) return NextResponse.json({ error: "rate_limited" }, { status: 429 });

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return invalid();
  }

  const text = (key: string) => {
    const value = form.get(key);
    return typeof value === "string" ? value : undefined;
  };
  const parsed = quoteSchema.safeParse({
    locale: text("locale"),
    company: text("company"),
    name: text("name"),
    email: text("email"),
    phone: text("phone"),
    giftType: text("giftType"),
    quantity: text("quantity"),
    addOns: form.getAll("addOns"),
    earlyBird: text("earlyBird") === "true",
    occasion: text("occasion"),
    neededBy: text("neededBy"),
    message: text("message"),
    website: text("website"),
  });
  if (!parsed.success) return invalid(...parsed.error.issues.map((i) => i.path.join(".")));
  const quote = parsed.data;

  const attachments: EmailAttachment[] = [];
  const logo = form.get("logo");
  if (logo instanceof File && logo.size > 0) {
    const ext = logoExtension(logo.name);
    if (!ext || logo.size > MAX_LOGO_BYTES) return invalid("logo");
    const content = Buffer.from(await logo.arrayBuffer());
    if (!looksLike(ext, content)) return invalid("logo");
    attachments.push({ filename: `logo.${ext}`, content });
  }

  // Our copy is the request itself: only report success if it was sent.
  try {
    await sendEmail({ to: NOTIFY_TO, ...ownerEmail(quote, attachments.length > 0), replyTo: quote.email, attachments });
  } catch (err) {
    console.error("[quote] request email failed", err);
    return NextResponse.json({ error: "email_failed" }, { status: 502 });
  }
  // A failure here must not hide that the request arrived.
  try {
    await sendEmail({ to: quote.email, ...customerEmail(quote), replyTo: SELLER.email });
  } catch (err) {
    console.error("[quote] customer confirmation failed", err);
  }
  return NextResponse.json({ ok: true });
}
