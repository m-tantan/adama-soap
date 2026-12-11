// Values used across the legal pages, the price line and the withdrawal emails.
// Change them here and every page picks them up.

export const SELLER = {
  name: "Adama GbR",
  owners: "Denise Peter & Yoav Manor",
  street: "Holzstr. 11, 2.A",
  postcode: "80469",
  city: { de: "München", en: "Munich" },
  country: { de: "Deutschland", en: "Germany" },
  email: "adamasoaps@gmail.com",
} as const;

export const RETURN_ADDRESS = {
  de: "Holzstr. 11, 2.A, 80469 München",
  en: "Holzstr. 11, 2.A, 80469 Munich, Germany",
} as const;

export const DELIVERY_TIME = { de: "3–5 Werktage", en: "3–5 business days" } as const;
export const CARRIER = "DHL";

// Shipping within Germany: 2,95 €, free from an order value of 15 €.
// The amounts the cart charges live in lib/shop.ts (SHIPPING_FEE_CENTS, FREE_SHIPPING_FROM_CENTS).
export const SHIPPING_TEXT = {
  de: "2,95 € pro Bestellung; ab 15 € Bestellwert versandkostenfrei",
  en: "€2.95 per order; free shipping from an order value of €15",
} as const;

// Date the legal texts went live, shown as "Stand" / "Last updated".
export const LEGAL_LAST_UPDATED = { de: "11. Dezember 2026", en: "11 December 2026" } as const;


export type Locale = "de" | "en";

export function asLocale(locale: string): Locale {
  return locale === "de" ? "de" : "en";
}

/** 8.5 → "8,50 €" in German, "€8.50" in English. */
export function formatPrice(amount: number, locale: string) {
  return new Intl.NumberFormat(locale === "de" ? "de-DE" : "en-GB", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/** Price per kilogram (Grundpreis) for a product sold by weight. */
export function pricePerKg(price: number, weightGrams: number) {
  return (price / weightGrams) * 1000;
}
