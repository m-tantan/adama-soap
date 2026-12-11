import { centsToValue, type Totals } from "@/lib/shop";

// PayPal Orders API v2 (live). The browser only gets an order id; every amount
// is set here on the server.
//
// Environment variables (Vercel):
//   NEXT_PUBLIC_PAYPAL_CLIENT_ID  required, Client ID of the live REST app
//                                 (developer.paypal.com → Apps & Credentials → Live)
//   PAYPAL_CLIENT_SECRET          required, Secret of that app (server only)
//   PAYPAL_API_BASE               optional, default https://api-m.paypal.com (only for testing)

const API_BASE = process.env.PAYPAL_API_BASE || "https://api-m.paypal.com";

export class PayPalError extends Error {
  constructor(
    message: string,
    public status: number,
    public issue?: string,
  ) {
    super(message);
  }
}

export function isPayPalConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID && process.env.PAYPAL_CLIENT_SECRET);
}

let cachedToken: { token: string; expires: number } | null = null;

async function accessToken() {
  if (cachedToken && cachedToken.expires > Date.now() + 60_000) return cachedToken.token;
  const id = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID;
  const secret = process.env.PAYPAL_CLIENT_SECRET;
  if (!id || !secret) throw new PayPalError("PayPal is not configured", 503);
  const res = await fetch(`${API_BASE}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new PayPalError(`PayPal auth failed: ${res.status}`, 502);
  const data = (await res.json()) as { access_token: string; expires_in: number };
  cachedToken = { token: data.access_token, expires: Date.now() + data.expires_in * 1000 };
  return data.access_token;
}

async function paypal<T>(path: string, init: { method: string; body?: unknown; headers?: Record<string, string> }) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: init.method,
    headers: {
      Authorization: `Bearer ${await accessToken()}`,
      "Content-Type": "application/json",
      ...init.headers,
    },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
    signal: AbortSignal.timeout(20_000),
  });
  const data = (await res.json().catch(() => ({}))) as T & { details?: { issue?: string }[]; message?: string };
  if (!res.ok) {
    throw new PayPalError(
      `PayPal ${init.method} ${path} failed: ${res.status} ${data.message ?? ""}`,
      res.status,
      data.details?.[0]?.issue,
    );
  }
  return data as T;
}

interface Money {
  currency_code: string;
  value: string;
}

export interface PayPalOrder {
  id: string;
  status: "CREATED" | "SAVED" | "APPROVED" | "VOIDED" | "COMPLETED" | "PAYER_ACTION_REQUIRED";
  payer?: { email_address?: string; name?: { given_name?: string; surname?: string } };
  purchase_units: {
    amount: Money & { breakdown?: { item_total?: Money; shipping?: Money } };
    items?: { name: string; description?: string; sku?: string; quantity: string; unit_amount: Money }[];
    shipping?: {
      name?: { full_name?: string };
      address?: {
        address_line_1?: string;
        address_line_2?: string;
        admin_area_2?: string;
        postal_code?: string;
        country_code?: string;
      };
    };
    payments?: { captures?: { id: string; status: string; create_time?: string }[] };
  }[];
}

const eur = (cents: number): Money => ({ currency_code: "EUR", value: centsToValue(cents) });

export function createOrder(totals: Totals, locale: "de" | "en") {
  return paypal<PayPalOrder>("/v2/checkout/orders", {
    method: "POST",
    body: {
      intent: "CAPTURE",
      purchase_units: [
        {
          description: "Adama Soaps",
          amount: {
            ...eur(totals.totalCents),
            breakdown: { item_total: eur(totals.subtotalCents), shipping: eur(totals.shippingCents) },
          },
          items: totals.lines.map((line) => ({
            name: line.name.slice(0, 127),
            ...(line.variant ? { description: line.variant.slice(0, 127) } : {}),
            sku: line.key,
            quantity: String(line.quantity),
            unit_amount: eur(line.unitCents),
            category: "PHYSICAL_GOODS",
          })),
        },
      ],
      application_context: {
        brand_name: "Adama Soaps",
        locale: locale === "de" ? "de-DE" : "en-DE",
        shipping_preference: "GET_FROM_FILE",
        // PayPal shows "Weiter" instead of "Jetzt bezahlen": the order is only
        // placed with "Zahlungspflichtig bestellen" on our review page.
        user_action: "CONTINUE",
      },
    },
  });
}

export function getOrder(id: string) {
  return paypal<PayPalOrder>(`/v2/checkout/orders/${encodeURIComponent(id)}`, { method: "GET" });
}

export function captureOrder(id: string) {
  return paypal<PayPalOrder>(`/v2/checkout/orders/${encodeURIComponent(id)}/capture`, {
    method: "POST",
    body: {},
    // Same request id → PayPal returns the same result instead of charging twice.
    headers: { "PayPal-Request-Id": `capture-${id}`, Prefer: "return=representation" },
  });
}

export const ORDER_ID_PATTERN = /^[A-Z0-9]{8,32}$/;
