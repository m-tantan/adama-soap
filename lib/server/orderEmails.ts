import { CARRIER, DELIVERY_TIME, SELLER, formatPrice } from "@/lib/legal";
import type { OrderSummary } from "./order";

// Texts of the order confirmation (to the customer) and the order notification (to us).

const money = (cents: number, locale: "de" | "en") => formatPrice(cents / 100, locale).replace(/ /g, " ");

function berlin(date: Date, locale: "de" | "en") {
  return new Intl.DateTimeFormat(locale === "de" ? "de-DE" : "en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Berlin",
  }).format(date);
}

function itemLines(order: OrderSummary, locale: "de" | "en") {
  return order.totals.lines.map(
    (l) =>
      `${l.quantity} × ${l.name}${l.variant ? ` (${l.variant})` : ""}   ${money(l.lineCents, locale)}`,
  );
}

function addressLines(order: OrderSummary) {
  const a = order.address;
  if (!a) return ["–"];
  return [a.name, a.line1, a.line2, `${a.postalCode} ${a.city}`].filter((s): s is string => Boolean(s));
}

const signature = [
  "Denise & Yoav",
  "",
  "Adama Soaps",
  `${SELLER.name}, ${SELLER.owners}`,
  `${SELLER.street}, ${SELLER.postcode} ${SELLER.city.de}`,
  `${SELLER.email} · www.adamasoaps.com`,
];

export function customerOrderEmail(
  order: OrderSummary,
  opts: { locale: "de" | "en"; invoiceNumber: string | null; paymentId: string; date: Date },
) {
  const { locale, invoiceNumber, paymentId, date } = opts;
  const t = order.totals;
  if (locale === "de") {
    return {
      subject: invoiceNumber
        ? `Ihre Bestellung bei Adama Soaps – Rechnung ${invoiceNumber}`
        : "Ihre Bestellung bei Adama Soaps – Bestellbestätigung",
      text: [
        order.firstName ? `Hallo ${order.firstName},` : "Hallo,",
        "",
        "vielen Dank für Ihre Bestellung bei Adama Soaps! Hiermit bestätigen wir Ihre Bestellung. Der Kaufvertrag ist mit Ihrer Bestellung und Zahlung über PayPal zustande gekommen.",
        "",
        "IHRE BESTELLUNG",
        `Bestellt am: ${berlin(date, "de")} Uhr`,
        ...(invoiceNumber ? [`Rechnungsnummer: ${invoiceNumber}`] : []),
        `PayPal-Transaktionscode: ${paymentId}`,
        "",
        ...itemLines(order, "de"),
        "",
        `Zwischensumme: ${money(t.subtotalCents, "de")}`,
        `Versand (${CARRIER}): ${t.shippingCents ? money(t.shippingCents, "de") : "kostenlos"}`,
        `Gesamtbetrag: ${money(t.totalCents, "de")}`,
        "Bezahlt über: PayPal",
        "Gemäß § 19 UStG wird keine Umsatzsteuer berechnet.",
        "",
        "LIEFERUNG",
        ...addressLines(order),
        "",
        `Wir versenden Ihre Bestellung mit ${CARRIER}. Die Lieferzeit beträgt ${DELIVERY_TIME.de}.`,
        "",
        "WIDERRUFSRECHT",
        "Sie haben ein 14-tägiges Widerrufsrecht. Die Einzelheiten finden Sie in der angehängten Widerrufsbelehrung (mit Muster-Widerrufsformular). Bitte beachten Sie: Unsere Seifen werden versiegelt geliefert (Papierband mit Etikett). Ein Widerruf ist nur für Seifen möglich, deren Versiegelung noch nicht entfernt wurde.",
        "Widerrufen können Sie über „Vertrag widerrufen“ auf www.adamasoaps.com/de/widerruf (Link im Seitenfuß jeder Seite) oder per E-Mail an adamasoaps@gmail.com.",
        "",
        "VERTRAGSBEDINGUNGEN",
        `Es gelten unsere Allgemeinen Geschäftsbedingungen (angehängt).${invoiceNumber ? " Ihre Rechnung finden Sie ebenfalls im Anhang." : ""} Bitte speichern Sie diese E-Mail und die Anhänge für Ihre Unterlagen.`,
        "",
        "Bei Fragen antworten Sie einfach auf diese E-Mail. Viel Freude mit Ihren Seifen!",
        "",
        "Herzliche Grüße",
        ...signature,
      ].join("\n"),
    };
  }
  return {
    subject: invoiceNumber
      ? `Your Adama Soaps order – invoice ${invoiceNumber}`
      : "Your Adama Soaps order – order confirmation",
    text: [
      order.firstName ? `Hello ${order.firstName},` : "Hello,",
      "",
      "Thank you for your order from Adama Soaps! This email confirms your order. The contract of sale was concluded with your order and payment via PayPal.",
      "",
      "YOUR ORDER",
      `Ordered on: ${berlin(date, "en")}`,
      ...(invoiceNumber ? [`Invoice number: ${invoiceNumber}`] : []),
      `PayPal transaction ID: ${paymentId}`,
      "",
      ...itemLines(order, "en"),
      "",
      `Subtotal: ${money(t.subtotalCents, "en")}`,
      `Shipping (${CARRIER}): ${t.shippingCents ? money(t.shippingCents, "en") : "free"}`,
      `Total: ${money(t.totalCents, "en")}`,
      "Paid via: PayPal",
      "No VAT is charged under § 19 UStG (small business regulation).",
      "",
      "DELIVERY",
      ...addressLines(order),
      "",
      `We ship your order with ${CARRIER}. Delivery takes ${DELIVERY_TIME.en}.`,
      "",
      "RIGHT OF WITHDRAWAL",
      "You have a 14-day right of withdrawal. The details are in the attached withdrawal information (including the model withdrawal form). Please note: our soaps are delivered sealed (paper band with label). A withdrawal is only possible for soaps whose seal has not been removed.",
      "You can withdraw using “Withdraw from contract” at www.adamasoaps.com/en/widerruf (link in the footer of every page) or by email to adamasoaps@gmail.com.",
      "",
      "TERMS",
      `Our Terms & Conditions apply (attached).${invoiceNumber ? " Your invoice is attached as well." : ""} Please keep this email and its attachments for your records.`,
      "",
      "If you have any questions, just reply to this email. Enjoy your soaps!",
      "",
      "Warm wishes",
      ...signature,
    ].join("\n"),
  };
}

export function ownerOrderEmail(
  order: OrderSummary,
  opts: { locale: "de" | "en"; invoiceNumber: string | null; paymentId: string; captureStatus: string; date: Date },
) {
  const t = order.totals;
  return {
    subject: `Neue Bestellung${opts.invoiceNumber ? ` ${opts.invoiceNumber}` : ""}: ${order.address?.name || order.payerName} – ${money(t.totalCents, "de")}`,
    text: [
      `Neue Bestellung über die Website am ${berlin(opts.date, "de")} Uhr.`,
      ...(opts.captureStatus !== "COMPLETED"
        ? ["", `ACHTUNG: Zahlungsstatus bei PayPal ist „${opts.captureStatus}“ – erst versenden, wenn PayPal die Zahlung als abgeschlossen zeigt.`]
        : []),
      ...(opts.invoiceNumber
        ? [`Rechnung ${opts.invoiceNumber} ist angehängt und wurde an den Kunden geschickt.`]
        : ["", "ACHTUNG: Es konnte keine Rechnungsnummer vergeben werden (Rechnungsspeicher nicht erreichbar). Bitte die Rechnung manuell erstellen."]),
      "",
      "ARTIKEL",
      ...itemLines(order, "de"),
      `Versand: ${t.shippingCents ? money(t.shippingCents, "de") : "kostenlos"}`,
      `Gesamt: ${money(t.totalCents, "de")}`,
      "",
      "VERSANDADRESSE",
      ...addressLines(order),
      "",
      `Kunde: ${order.payerName} <${order.email}>`,
      `Sprache der Seite: ${opts.locale.toUpperCase()}`,
      `PayPal-Bestellung: ${order.id}`,
      `PayPal-Transaktionscode: ${opts.paymentId}`,
    ].join("\n"),
  };
}
