import { NextResponse } from "next/server";
import { cartRequestSchema } from "@/lib/checkout";
import { PayPalError, createOrder, isPayPalConfigured } from "@/lib/server/paypal";
import { computeTotals } from "@/lib/shop";

// Creates the PayPal order for the cart. Prices come from data/products.ts, never
// from the browser.

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const parsed = cartRequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid" }, { status: 400 });
  if (!isPayPalConfigured()) return NextResponse.json({ error: "not_configured" }, { status: 503 });

  const totals = computeTotals(parsed.data.lines);
  if (totals.lines.length === 0) return NextResponse.json({ error: "empty" }, { status: 400 });

  try {
    const order = await createOrder(totals, parsed.data.locale);
    return NextResponse.json({ id: order.id });
  } catch (err) {
    console.error("[checkout] create order failed", err);
    return NextResponse.json({ error: "failed" }, { status: err instanceof PayPalError && err.status === 503 ? 503 : 502 });
  }
}
