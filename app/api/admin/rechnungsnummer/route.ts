import { timingSafeEqual } from "node:crypto";
import { isInvoiceStoreConfigured, lastInvoiceNumber, nextInvoiceNumber } from "@/lib/server/invoiceNumber";

// www.adamasoaps.com/api/admin/rechnungsnummer
// Reserve the next invoice number for an invoice written by hand (e.g. for cafés),
// so the website never uses the same number. The browser asks for a password:
// user name anything, password = ADMIN_PASSWORD (Vercel environment variable).

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function authorized(request: Request) {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return false;
  const header = request.headers.get("authorization") ?? "";
  if (!header.startsWith("Basic ")) return false;
  const decoded = Buffer.from(header.slice(6), "base64").toString("utf8");
  const given = Buffer.from(decoded.slice(decoded.indexOf(":") + 1));
  const expected = Buffer.from(password);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

function page(body: string, status = 200) {
  return new Response(
    `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><meta name="robots" content="noindex">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Rechnungsnummer – Adama</title>
<style>body{font-family:system-ui,sans-serif;background:#29291F;color:#CFCBC0;max-width:520px;margin:60px auto;padding:0 24px;line-height:1.6}
h1{color:#fff;font-size:26px}.n{font-size:44px;color:#fff;font-weight:700;margin:8px 0}
button{background:#D7D5AC;color:#29291F;border:0;border-radius:300px;padding:12px 28px;font-size:15px;font-weight:600;cursor:pointer}</style>
</head><body>${body}</body></html>`,
    { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } },
  );
}

function unauthorized() {
  return new Response("Passwort erforderlich", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Adama Rechnungsnummer", charset="UTF-8"' },
  });
}

const form = `<form method="post"><button type="submit">Nächste Nummer für eine manuelle Rechnung reservieren</button></form>`;

export async function GET(request: Request) {
  if (!authorized(request)) return unauthorized();
  if (!isInvoiceStoreConfigured()) return page("<h1>Rechnungsspeicher nicht eingerichtet</h1>", 503);
  const last = await lastInvoiceNumber();
  return page(
    `<h1>Rechnungsnummern</h1><p>Zuletzt vergeben (Website oder manuell):</p><p class="n">${last ? `RE ${last}` : "–"}</p>${form}`,
  );
}

export async function POST(request: Request) {
  if (!authorized(request)) return unauthorized();
  if (!isInvoiceStoreConfigured()) return page("<h1>Rechnungsspeicher nicht eingerichtet</h1>", 503);
  const number = await nextInvoiceNumber();
  return page(
    `<h1>Ihre Rechnungsnummer</h1><p class="n">RE ${number}</p><p>Diese Nummer ist jetzt für Ihre manuelle Rechnung reserviert. Die Website verwendet sie nicht.</p>${form}`,
  );
}
