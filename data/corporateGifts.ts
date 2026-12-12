// Corporate gift sets, volume discounts and extras.
// Change a price, name or minimum quantity HERE: the page, the price calculator and
// the quote emails all use this file. Afterwards run
//   node scripts/generate-catalogue.mjs
// so the PDF catalogue shows the same prices.
// All prices are in euro cents (850 = 8.50 €).

type Text = { en: string; de: string };

export interface GiftPlan {
  id: "thank-you" | "duo" | "grounded" | "premium";
  name: Text;
  contents: Text;
  priceCents: number;
  /** Smallest number of pieces a company can order. */
  minQuantity: number;
  badge?: Text;
  /** Shown with a highlighted frame. */
  highlighted?: boolean;
  /** Path under /public. Without it the card says "Photo coming soon". */
  image?: string;
}

export const giftPlans: GiftPlan[] = [
  {
    id: "thank-you",
    name: { en: "Thank-you bar", de: "Danke-Seife" },
    contents: {
      en: "1 soap (100 g) in our Adama kraft band, thank-you note with your logo, jute cord",
      de: "1 Seife (100 g) in unserer Adama-Banderole, Danke-Karte mit Ihrem Logo, Juteband",
    },
    priceCents: 850,
    minQuantity: 30,
    image: "/images/products/VibrantLemonGrass/1.png",
  },
  {
    id: "duo",
    name: { en: "Duo box", de: "Duo-Box" },
    contents: {
      en: "2 soaps in a straw-filled gift box, small thank-you note with your logo",
      de: "2 Seifen in der mit Stroh gefüllten Geschenkbox, kleine Danke-Karte mit Ihrem Logo",
    },
    priceCents: 1750,
    minQuantity: 20,
    badge: { en: "Most popular", de: "Am beliebtesten" },
    highlighted: true,
    image: "/images/products/ChristmasDuo/1.png",
  },
  {
    id: "grounded",
    name: { en: "Grounded set", de: "Grounded-Set" },
    contents: {
      en: "1 soap on a handmade wooden soap dish, thank-you note with your logo, jute cord, wood wool, kraft box",
      de: "1 Seife auf handgefertigter Holz-Seifenschale, Danke-Karte mit Ihrem Logo, Juteband, Holzwolle, Kraftbox",
    },
    priceCents: 3400,
    minQuantity: 15,
    badge: { en: "Handmade dish", de: "Handgefertigte Schale" },
  },
  {
    id: "premium",
    name: { en: "Premium set", de: "Premium-Set" },
    contents: {
      en: "2 soaps, handmade wooden soap dish, 250 g coffee from a partner café, thank-you note with your logo, gift box",
      de: "2 Seifen, handgefertigte Holz-Seifenschale, 250 g Kaffee aus einem Partnercafé, Danke-Karte mit Ihrem Logo, Geschenkbox",
    },
    priceCents: 4700,
    minQuantity: 10,
  },
];

/** Largest first. Applies to the price of the set, not to the extras. */
export const volumeDiscounts = [
  { fromQuantity: 250, percent: 10 },
  { fromQuantity: 100, percent: 5 },
];

/** Extra discount for Christmas orders confirmed by 31 October; added to the volume discount. */
export const EARLY_BIRD_PERCENT = 5;

export interface GiftAddOn {
  id: "custom-card" | "name-card" | "multi-ship";
  name: Text;
  priceCents: number;
  unit: Text;
}

export const giftAddOns: GiftAddOn[] = [
  {
    id: "custom-card",
    name: { en: "Your own message printed on the note", de: "Ihre eigene Botschaft auf der Karte" },
    priceCents: 50,
    unit: { en: "per piece", de: "pro Stück" },
  },
  {
    id: "name-card",
    name: { en: "Recipient's name on each note", de: "Name der beschenkten Person auf jeder Karte" },
    priceCents: 50,
    unit: { en: "per piece", de: "pro Stück" },
  },
  {
    id: "multi-ship",
    name: {
      en: "Shipping to individual addresses (e.g. remote staff)",
      de: "Versand an einzelne Adressen (z. B. Mitarbeitende im Homeoffice)",
    },
    priceCents: 495,
    unit: { en: "per parcel", de: "pro Paket" },
  },
];

/** German tax limit per person for client and staff gifts. */
export const GIFT_TAX_LIMIT_CENTS = 5000;

export const MAX_GIFT_QUANTITY = 10000;

/** Public Google reviews, quoted word for word. */
export const googleReviews = [
  { name: "Sarah Marie S.", text: "A wonderfully pleasant scent; it leaves the skin incredibly soft and supple." },
  { name: "Ilan R.", text: "The quality is excellent—natural ingredients, great scents." },
  { name: "Angela S.", text: "These wonderful soaps are an absolute must-have!" },
];

export interface CorporateClient {
  name: string;
  order: Text;
  text: Text;
  /** Paths under /public. */
  images: { src: string; alt: Text }[];
  /** One sentence from the company, in their own words. Shown only when filled in. */
  quote?: Text;
}

/** Example orders from companies. Only add a company with its permission. */
export const corporateClients: CorporateClient[] = [
  {
    name: "CE Haus & Gartenservice",
    order: { en: "50 Forest soaps · Christmas gifts for customers", de: "50 Forest-Seifen · Weihnachtsgeschenke für Kunden" },
    text: {
      en: "Each soap came in our Adama band, tied with cord and a sprig of fir. The note carries their logo and their own Christmas greeting.",
      de: "Jede Seife kam in unserer Adama-Banderole, gebunden mit Kordel und einem Tannenzweig. Auf der Karte: ihr Logo und ihr eigener Weihnachtsgruß.",
    },
    images: [
      {
        src: "/images/corporate/ce-christmas-soap.jpg",
        alt: { en: "Adama soap with a fir sprig and a note with the company's logo", de: "Adama-Seife mit Tannenzweig und einer Karte mit dem Firmenlogo" },
      },
      {
        src: "/images/corporate/ce-christmas-box.jpg",
        alt: { en: "A box full of Forest soaps with company notes, ready to hand out", de: "Eine Kiste voller Forest-Seifen mit Firmenkarten, bereit zum Verschenken" },
      },
    ],
  },
];

export interface GiftEstimate {
  discountPercent: number;
  /** Everything for one recipient: the set after the discount plus extras. */
  unitCents: number;
  totalCents: number;
}

/** Price for a plan and quantity, or null if the quantity is below the minimum or invalid. */
export function estimateGift(
  planId: string,
  quantity: number,
  addOnIds: readonly string[],
  earlyBird: boolean,
): GiftEstimate | null {
  const plan = giftPlans.find((p) => p.id === planId);
  if (!plan || !Number.isInteger(quantity) || quantity < plan.minQuantity || quantity > MAX_GIFT_QUANTITY) return null;
  const volume = volumeDiscounts.find((d) => quantity >= d.fromQuantity)?.percent ?? 0;
  const discountPercent = volume + (earlyBird ? EARLY_BIRD_PERCENT : 0);
  const setCents = Math.round((plan.priceCents * (100 - discountPercent)) / 100);
  const addOnCents = giftAddOns.filter((a) => addOnIds.includes(a.id)).reduce((sum, a) => sum + a.priceCents, 0);
  const unitCents = setCents + addOnCents;
  return { discountPercent, unitCents, totalCents: unitCents * quantity };
}
