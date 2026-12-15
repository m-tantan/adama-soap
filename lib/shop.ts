import { products } from "@/data/products";
import type { Product } from "@/types";

// Prices, shipping and cart lines. Used by the cart in the browser AND by the
// checkout API, so the server always recalculates every amount itself.
// All amounts are in euro cents to avoid rounding errors.

export const SHIPPING_FEE_CENTS = 295;
export const FREE_SHIPPING_FROM_CENTS = 1500;
export const MAX_QUANTITY = 5;

/** Products whose customer picks two soaps (the Christmas Duo). */
export const SCENT_CHOICE_PRODUCTS = ["adama-christmas-duo"] as const;

/** Soaps that can be chosen for the Duo. */
export const SCENTS = ["calm", "forest", "sunny-sage", "vibrant-lemon-grass"] as const;
export type Scent = (typeof SCENTS)[number];

export interface CartLine {
  slug: string;
  quantity: number;
  /** Two chosen soaps, only for SCENT_CHOICE_PRODUCTS. Stored sorted. */
  scents?: [Scent, Scent];
}

export interface PricedLine extends CartLine {
  key: string;
  product: Product;
  name: string;
  /** "Calm + Forest" for the Duo, otherwise undefined. */
  variant?: string;
  unitCents: number;
  lineCents: number;
}

export interface Totals {
  lines: PricedLine[];
  quantity: number;
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  /** How much is missing for free shipping (0 when shipping is already free). */
  missingForFreeShippingCents: number;
}

export function needsScents(slug: string) {
  return (SCENT_CHOICE_PRODUCTS as readonly string[]).includes(slug);
}

export function isScent(value: string): value is Scent {
  return (SCENTS as readonly string[]).includes(value);
}

/** Can this soap be chosen for the Duo right now? (Not when it is sold out.) */
export function isScentAvailable(scent: Scent) {
  const product = products.find((p) => p.slug === scent);
  return !!product && isPurchasable(product);
}

/** Soaps that can be chosen for the Duo right now. */
export function availableScents(): Scent[] {
  return SCENTS.filter(isScentAvailable);
}

export function scentName(scent: Scent) {
  return products.find((p) => p.slug === scent)?.name ?? scent;
}

export function sortScents(a: Scent, b: Scent): [Scent, Scent] {
  return a <= b ? [a, b] : [b, a];
}

/** Identifies a line: the same product with the same scents is one line. */
export function lineKey(line: Pick<CartLine, "slug" | "scents">) {
  return line.scents ? `${line.slug}:${line.scents.join("+")}` : line.slug;
}

/** Inverse of lineKey; used for the PayPal item SKU. Returns null if invalid. */
export function parseLineKey(key: string): Pick<CartLine, "slug" | "scents"> | null {
  const [slug, scentPart] = key.split(":");
  if (!slug) return null;
  if (!needsScents(slug)) return scentPart === undefined ? { slug } : null;
  const scents = (scentPart ?? "").split("+");
  if (scents.length !== 2 || !scents.every(isScent)) return null;
  return { slug, scents: sortScents(scents[0] as Scent, scents[1] as Scent) };
}

export function findProduct(slug: string) {
  return products.find((p) => p.slug === slug);
}

/** Can this product be ordered right now? */
export function isPurchasable(product: Product) {
  return product.inStock && !product.availableFrom;
}

export function priceCents(product: Product) {
  return Math.round((product.salePrice ?? product.price) * 100);
}

/** Valid cart line for a product, or null (unknown product, missing scents, …). */
export function normalizeLine(line: CartLine): CartLine | null {
  const product = findProduct(line.slug);
  if (!product || !isPurchasable(product)) return null;
  // Carts saved before the limit was lowered keep the item, capped at the limit.
  // (The checkout API itself rejects larger quantities.)
  const quantity = Math.min(MAX_QUANTITY, Math.floor(line.quantity));
  if (!(quantity >= 1)) return null;
  if (needsScents(line.slug)) {
    if (!line.scents || line.scents.length !== 2 || !line.scents.every(isScent)) return null;
    if (!line.scents.every(isScentAvailable)) return null;
    return { slug: line.slug, quantity, scents: sortScents(line.scents[0], line.scents[1]) };
  }
  return { slug: line.slug, quantity };
}

export function computeTotals(input: CartLine[]): Totals {
  const lines: PricedLine[] = [];
  for (const raw of input) {
    const line = normalizeLine(raw);
    if (!line) continue;
    const product = findProduct(line.slug)!;
    const unitCents = priceCents(product);
    lines.push({
      ...line,
      key: lineKey(line),
      product,
      name: product.name,
      variant: line.scents ? line.scents.map(scentName).join(" + ") : undefined,
      unitCents,
      lineCents: unitCents * line.quantity,
    });
  }
  const subtotalCents = lines.reduce((sum, l) => sum + l.lineCents, 0);
  const quantity = lines.reduce((sum, l) => sum + l.quantity, 0);
  const shippingCents = lines.length === 0 || subtotalCents >= FREE_SHIPPING_FROM_CENTS ? 0 : SHIPPING_FEE_CENTS;
  return {
    lines,
    quantity,
    subtotalCents,
    shippingCents,
    totalCents: subtotalCents + shippingCents,
    missingForFreeShippingCents: lines.length === 0 ? 0 : Math.max(0, FREE_SHIPPING_FROM_CENTS - subtotalCents),
  };
}

/** 850 → "8.50" (PayPal amount format). */
export function centsToValue(cents: number) {
  return (cents / 100).toFixed(2);
}

/** "8.50" → 850. */
export function valueToCents(value: string) {
  return Math.round(Number(value) * 100);
}
