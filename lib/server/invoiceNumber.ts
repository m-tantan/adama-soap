// Invoice numbers continue the manual sequence: two-digit year + running number
// within the year, e.g. 2648, 2649, … and from January 2027: 2701, 2702, …
// The website and manually written invoices share this counter: reserve numbers
// for manual invoices at /api/admin/rechnungsnummer.
//
// Stored in Upstash Redis (free; add it in Vercel → Storage / Marketplace → Upstash Redis,
// region Frankfurt). Vercel then sets KV_REST_API_URL and KV_REST_API_TOKEN.
//
// Environment variables (Vercel):
//   KV_REST_API_URL / KV_REST_API_TOKEN       set by the Upstash integration
//     (UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN are accepted too)
//   INVOICE_LAST_NUMBER   the last invoice number already issued by hand, e.g. 2647.
//                         Only used once, to start the counter of that year.

function redisConfig() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url: url.replace(/\/$/, ""), token } : null;
}

export function isInvoiceStoreConfigured() {
  return redisConfig() !== null;
}

export async function redis<T = unknown>(...command: (string | number)[]): Promise<T> {
  const config = redisConfig();
  if (!config) throw new Error("Invoice store (Upstash Redis) is not configured");
  const res = await fetch(config.url, {
    method: "POST",
    headers: { Authorization: `Bearer ${config.token}`, "Content-Type": "application/json" },
    body: JSON.stringify(command.map(String)),
    signal: AbortSignal.timeout(10_000),
  });
  const data = (await res.json().catch(() => ({}))) as { result?: T; error?: string };
  if (!res.ok || data.error) throw new Error(`Redis ${command[0]} failed: ${res.status} ${data.error ?? ""}`);
  return data.result as T;
}

/** Two-digit year in Germany right now, e.g. "26". */
export function currentYearPrefix(date = new Date()) {
  return new Intl.DateTimeFormat("de-DE", { year: "2-digit", timeZone: "Europe/Berlin" }).format(date);
}

const counterKey = (prefix: string) => `invoice:counter:20${prefix}`;

export function formatInvoiceNumber(prefix: string, sequence: number) {
  return `${prefix}${String(sequence).padStart(2, "0")}`;
}

/** Starts this year's counter from INVOICE_LAST_NUMBER (e.g. 2647 → next is 2648). */
async function seedCounter(prefix: string) {
  const last = (process.env.INVOICE_LAST_NUMBER || "").trim();
  if (last.startsWith(prefix) && /^\d+$/.test(last) && last.length > prefix.length) {
    await redis("SET", counterKey(prefix), Number(last.slice(prefix.length)), "NX");
  }
}

/** Takes the next invoice number, e.g. "2648". */
export async function nextInvoiceNumber(date = new Date()) {
  const prefix = currentYearPrefix(date);
  await seedCounter(prefix);
  const sequence = await redis<number>("INCR", counterKey(prefix));
  return formatInvoiceNumber(prefix, sequence);
}

/** Last number issued this year, or null if none yet. */
export async function lastInvoiceNumber(date = new Date()) {
  const prefix = currentYearPrefix(date);
  await seedCounter(prefix);
  const value = await redis<string | null>("GET", counterKey(prefix));
  return value ? formatInvoiceNumber(prefix, Number(value)) : null;
}
