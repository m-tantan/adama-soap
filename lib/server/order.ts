import { computeTotals, parseLineKey, valueToCents, type CartLine, type Totals } from "@/lib/shop";
import type { PayPalOrder } from "./paypal";

// Turns a PayPal order into the data we show on the review page and in the order
// emails, and checks it against our own prices.

export interface ShippingAddress {
  name: string;
  line1: string;
  line2?: string;
  postalCode: string;
  city: string;
  countryCode: string;
}

export interface OrderSummary {
  id: string;
  status: PayPalOrder["status"];
  payerName: string;
  firstName: string;
  email: string;
  address: ShippingAddress | null;
  totals: Totals;
  /** Amounts in the PayPal order match our prices for these products. */
  amountsMatch: boolean;
  /** We only ship within Germany. */
  shipsToGermany: boolean;
}

export function summarizeOrder(order: PayPalOrder): OrderSummary {
  const unit = order.purchase_units[0];
  const lines: CartLine[] = [];
  let skusValid = true;
  for (const item of unit?.items ?? []) {
    const parsed = item.sku ? parseLineKey(item.sku) : null;
    if (!parsed) {
      skusValid = false;
      continue;
    }
    lines.push({ ...parsed, quantity: Number(item.quantity) });
  }
  const totals = computeTotals(lines);

  // Every PayPal item must be one of our lines at our price, and the order total
  // must be our total. Otherwise the order was not created by our checkout.
  const items = unit?.items ?? [];
  const amountsMatch =
    skusValid &&
    items.length === totals.lines.length &&
    items.every((item) => {
      const line = totals.lines.find((l) => l.key === item.sku);
      return (
        line !== undefined &&
        String(line.quantity) === item.quantity &&
        item.unit_amount.currency_code === "EUR" &&
        valueToCents(item.unit_amount.value) === line.unitCents
      );
    }) &&
    unit?.amount.currency_code === "EUR" &&
    valueToCents(unit.amount.value) === totals.totalCents &&
    valueToCents(unit.amount.breakdown?.shipping?.value ?? "0") === totals.shippingCents;

  const a = unit?.shipping?.address;
  const address: ShippingAddress | null = a
    ? {
        name: unit?.shipping?.name?.full_name ?? "",
        line1: a.address_line_1 ?? "",
        line2: a.address_line_2 || undefined,
        postalCode: a.postal_code ?? "",
        city: a.admin_area_2 ?? "",
        countryCode: a.country_code ?? "",
      }
    : null;

  const given = order.payer?.name?.given_name ?? "";
  const payerName = [given, order.payer?.name?.surname].filter(Boolean).join(" ") || address?.name || "";

  return {
    id: order.id,
    status: order.status,
    payerName,
    firstName: given || payerName.split(" ")[0] || "",
    email: order.payer?.email_address ?? "",
    address,
    totals,
    amountsMatch,
    shipsToGermany: address?.countryCode === "DE",
  };
}
