import { readFile } from "node:fs/promises";
import path from "node:path";
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import { SELLER, formatPrice } from "@/lib/legal";

// Invoice PDF in the layout of our manual invoices (logo top right, product table,
// colour bar, address footer). Kleinunternehmer: no VAT (§ 19 UStG).
//
// Environment variables (Vercel), kept out of the public repository:
//   INVOICE_TAX_NUMBER   Steuernummer, printed on every invoice
//   INVOICE_IBAN         optional, printed as "Bankverbindung"

// Phone number: printed only in the invoice footer, nowhere else on the site.
const INVOICE_PHONE = "+49 157 30104878";

export interface InvoiceLine {
  name: string;
  variant?: string;
  quantity: number;
  unitCents: number;
  lineCents: number;
}

export interface InvoiceData {
  number: string;
  date: Date;
  locale: "de" | "en";
  firstName: string;
  customer: { name: string; line1: string; line2?: string; postalCode: string; city: string };
  lines: InvoiceLine[];
  shippingCents: number;
  totalCents: number;
  paymentId: string;
}

const labels = {
  de: {
    invoice: "Rechnung",
    hello: (n: string) => (n ? `Hallo ${n},` : "Hallo,"),
    intro: "hiermit stellen wir folgende Ware in Rechnung:",
    product: "Produkt",
    quantity: "Menge",
    unit: "Stückpreis",
    amount: "Betrag",
    shipping: "Versand (DHL)",
    free: "kostenlos",
    total: "Gesamtsumme",
    paid: (d: string) => `Bereits bezahlt via PayPal am ${d}`,
    paymentId: "PayPal-Transaktionscode",
    period: (m: string) => `Leistungszeitraum: ${m}`,
    taxNumber: "Steuernummer",
    bank: "Bankverbindung",
    vat: "Gemäß § 19 Abs. 1 UStG wird keine Umsatzsteuer berechnet.",
    regards: "Herzliche Grüße",
    tel: "Tel",
    mail: "Mail",
  },
  en: {
    invoice: "Invoice",
    hello: (n: string) => (n ? `Hello ${n},` : "Hello,"),
    intro: "we hereby invoice the following goods:",
    product: "Product",
    quantity: "Quantity",
    unit: "Unit price",
    amount: "Amount",
    shipping: "Shipping (DHL)",
    free: "free",
    total: "Total",
    paid: (d: string) => `Already paid via PayPal on ${d}`,
    paymentId: "PayPal transaction ID",
    period: (m: string) => `Period of supply: ${m}`,
    taxNumber: "Tax number",
    bank: "Bank details",
    vat: "No VAT is charged in accordance with § 19 (1) UStG (small business).",
    regards: "Warm wishes",
    tel: "Tel",
    mail: "Mail",
  },
};

const BLACK = rgb(0, 0, 0);
const BAR_COLORS = [rgb(0.86, 0.77, 0.63), rgb(0.95, 0.94, 0.78), rgb(0.48, 0.5, 0.31), rgb(0.32, 0.28, 0.24)];
const LEFT = 71;
const RIGHT = 533;

function berlinDate(date: Date, locale: "de" | "en") {
  return new Intl.DateTimeFormat(locale === "de" ? "de-DE" : "en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "Europe/Berlin",
  }).format(date);
}

function berlinMonth(date: Date, locale: "de" | "en") {
  return new Intl.DateTimeFormat(locale === "de" ? "de-DE" : "en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "Europe/Berlin",
  }).format(date);
}

/** Standard PDF fonts only cover Western European characters: map the rest. */
function safeText(font: PDFFont, text: string) {
  let out = "";
  for (const ch of text) {
    try {
      font.encodeText(ch);
      out += ch;
    } catch {
      const plain = ch.normalize("NFD").replace(/[̀-ͯ]/g, "");
      try {
        font.encodeText(plain);
        out += plain;
      } catch {
        out += "?";
      }
    }
  }
  return out;
}

/** Splits text into lines that fit the width. */
function wrap(font: PDFFont, text: string, size: number, width: number) {
  const words = safeText(font, text).split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(next, size) <= width || !current) current = next;
    else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

let logoBytes: Uint8Array | null = null;

async function loadLogo() {
  logoBytes ??= await readFile(path.join(process.cwd(), "lib/server/assets/logo.png"));
  return logoBytes;
}

export async function createInvoicePdf(data: InvoiceData) {
  const l = labels[data.locale];
  const money = (cents: number) => formatPrice(cents / 100, data.locale).replace(/ /g, " ");
  const pdf = await PDFDocument.create();
  pdf.setTitle(`${l.invoice} ${data.number} – ${SELLER.name}`);
  pdf.setAuthor(SELLER.name);
  const page: PDFPage = pdf.addPage([595.28, 841.89]);
  const height = page.getHeight();
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);

  // y is measured from the top of the page, like in a text editor.
  const text = (s: string, x: number, y: number, opts: { size?: number; font?: PDFFont } = {}) => {
    const font = opts.font ?? regular;
    page.drawText(safeText(font, s), { x, y: height - y, size: opts.size ?? 10.5, font, color: BLACK });
  };
  const textRight = (s: string, xRight: number, y: number, opts: { size?: number; font?: PDFFont } = {}) => {
    const font = opts.font ?? regular;
    const size = opts.size ?? 10.5;
    const clean = safeText(font, s);
    text(clean, xRight - font.widthOfTextAtSize(clean, size), y, { size, font });
  };

  // Sender line and customer address
  text(`${SELLER.name}, ${SELLER.street}, ${SELLER.postcode} ${SELLER.city.de}`, LEFT, 80, { size: 10 });
  const address = [data.customer.name, data.customer.line1, data.customer.line2, `${data.customer.postalCode} ${data.customer.city}`]
    .filter((s): s is string => Boolean(s && s.trim()));
  address.forEach((line, i) => text(line, LEFT, 124 + i * 14));

  // Logo top right
  const logo = await pdf.embedPng(await loadLogo());
  const logoWidth = 168;
  const logoHeight = (logo.height / logo.width) * logoWidth;
  page.drawImage(logo, { x: RIGHT - logoWidth, y: height - 68 - logoHeight, width: logoWidth, height: logoHeight });

  // Title, greeting, date
  const title = `${l.invoice} ${data.number}`;
  text(title, LEFT, 222, { size: 11, font: bold });
  page.drawLine({
    start: { x: LEFT, y: height - 224.5 },
    end: { x: LEFT + bold.widthOfTextAtSize(title, 11), y: height - 224.5 },
    thickness: 0.8,
    color: BLACK,
  });
  text(l.hello(data.firstName), LEFT, 251);
  text(l.intro, LEFT, 265);
  textRight(berlinDate(data.date, data.locale), RIGHT, 265);

  // Product table
  const cols = [LEFT, 280, 340, 435, RIGHT];
  const pad = 5;
  let y = 290;
  const rows: { cells: string[][]; bold?: boolean }[] = [
    { cells: [[l.product], [l.quantity], [l.unit], [l.amount]], bold: true },
    ...data.lines.map((line) => ({
      cells: [
        [...wrap(regular, line.name, 10.5, cols[1] - cols[0] - 2 * pad), ...(line.variant ? wrap(regular, `* ${line.variant}`, 10.5, cols[1] - cols[0] - 2 * pad) : [])],
        [String(line.quantity)],
        [money(line.unitCents)],
        [money(line.lineCents)],
      ],
    })),
    { cells: [[l.shipping], [""], [""], [data.shippingCents ? money(data.shippingCents) : l.free]] },
    {
      cells: [[l.total], [String(data.lines.reduce((s, x) => s + x.quantity, 0))], [""], [money(data.totalCents)]],
      bold: true,
    },
  ];
  const lineHeight = 13;
  const tableTop = y;
  const rowTops: number[] = [];
  for (const row of rows) {
    rowTops.push(y);
    const linesInRow = Math.max(...row.cells.map((c) => c.length));
    row.cells.forEach((cell, i) =>
      cell.forEach((s, j) => {
        const opts = { font: row.bold ? bold : regular };
        const yy = y + 15 + j * lineHeight;
        if (i === 0) text(s, cols[0] + pad, yy, opts);
        else textRight(s, cols[i + 1] - pad, yy, opts);
      }),
    );
    y += 8 + linesInRow * lineHeight + 2;
  }
  const border = { thickness: 0.8, color: BLACK };
  for (const top of [...rowTops, y]) {
    page.drawLine({ start: { x: cols[0], y: height - top }, end: { x: cols[4], y: height - top }, ...border });
  }
  for (const x of cols) {
    page.drawLine({ start: { x, y: height - tableTop }, end: { x, y: height - y }, ...border });
  }

  // Payment, tax and greeting
  y += 26;
  text(l.paid(berlinDate(data.date, data.locale)), LEFT, y);
  y += 14;
  text(`${l.paymentId}: ${data.paymentId}`, LEFT, y);
  y += 14;
  text(l.period(berlinMonth(data.date, data.locale)), LEFT, y);
  y += 26;
  const taxNumber = process.env.INVOICE_TAX_NUMBER?.trim();
  const iban = process.env.INVOICE_IBAN?.trim();
  if (taxNumber) {
    text(`${l.taxNumber}: ${taxNumber}`, LEFT, y);
    y += 14;
  }
  if (iban) {
    text(`${l.bank}: ${iban}`, LEFT, y);
    y += 14;
  }
  text(l.vat, LEFT, y);
  y += 28;
  text(l.regards, LEFT, y);
  y += 28;
  text("Denise & Yoav", LEFT, y);
  y += 14;
  text(SELLER.name, LEFT, y);

  // Colour bar and footer
  const barTop = Math.max(y + 40, 583);
  const segments = [LEFT, 188, 303, 415, RIGHT];
  BAR_COLORS.forEach((color, i) =>
    page.drawRectangle({
      x: segments[i],
      y: height - barTop - 30,
      width: segments[i + 1] - segments[i],
      height: 30,
      color,
    }),
  );
  const footer = [
    SELLER.name,
    SELLER.street,
    `${SELLER.postcode} ${SELLER.city.de}`,
    `${l.tel}: ${INVOICE_PHONE}`,
    `${l.mail}: ${SELLER.email}`,
  ];
  footer.forEach((line, i) => textRight(line, RIGHT, barTop + 48 + i * 14, { font: bold }));

  return pdf.save();
}
