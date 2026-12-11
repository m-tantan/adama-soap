import { NextResponse } from "next/server";
import type { ReviewOrder } from "@/lib/checkout";
import { summarizeOrder } from "@/lib/server/order";
import { ORDER_ID_PATTERN, PayPalError, getOrder, isPayPalConfigured } from "@/lib/server/paypal";

// Order details for the review page ("Bestellung prüfen"), read from PayPal after
// the customer chose payment and shipping address there.

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!ORDER_ID_PATTERN.test(id)) return NextResponse.json({ error: "invalid" }, { status: 400 });
  if (!isPayPalConfigured()) return NextResponse.json({ error: "not_configured" }, { status: 503 });

  try {
    const s = summarizeOrder(await getOrder(id));
    const body: ReviewOrder = {
      id: s.id,
      status: s.status,
      payerName: s.payerName,
      email: s.email,
      address: s.address,
      lines: s.totals.lines.map((l) => ({
        key: l.key,
        name: l.name,
        variant: l.variant,
        quantity: l.quantity,
        unitCents: l.unitCents,
        lineCents: l.lineCents,
      })),
      subtotalCents: s.totals.subtotalCents,
      shippingCents: s.totals.shippingCents,
      totalCents: s.totals.totalCents,
      amountsMatch: s.amountsMatch,
      shipsToGermany: s.shipsToGermany,
    };
    return NextResponse.json(body, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    if (err instanceof PayPalError && (err.status === 404 || err.status === 403)) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }
    console.error("[checkout] get order failed", err);
    return NextResponse.json({ error: "failed" }, { status: 502 });
  }
}
