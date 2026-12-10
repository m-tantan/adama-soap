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

// Until our own cart (Phase 3) can charge shipping, every order ships free.
export const FREE_SHIPPING = true;

// Date the legal texts went live, shown as "Stand" / "Last updated".
export const LEGAL_LAST_UPDATED = { de: "10. Dezember 2026", en: "10 December 2026" } as const;

export const SITE_URL = "https://www.adamasoaps.com";

export type Locale = "de" | "en";

export function asLocale(locale: string): Locale {
  return locale === "de" ? "de" : "en";
}

export function withdrawalUrl(locale: Locale) {
  return `${SITE_URL}/${locale}/vertrag-widerrufen`;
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
