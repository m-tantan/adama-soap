import { z } from "zod";
import { MAX_GIFT_QUANTITY, giftAddOns, giftPlans } from "@/data/corporateGifts";

// Shared between the quote form (client) and POST /api/quote (server).

/** What can be asked for: the gift sets, "not sure yet" and wholesale. */
export const giftTypes: string[] = [...giftPlans.map((p) => p.id), "unsure", "wholesale"];

export const occasions = ["christmas", "onboarding", "birthdays", "clients", "events", "other"] as const;

// Vercel rejects requests above 4.5 MB, so the logo has to stay below that.
export const MAX_LOGO_BYTES = 4 * 1024 * 1024;

/** "png", "svg" or "pdf"; null for every other file. */
export function logoExtension(filename: string) {
  const ext = filename.split(".").pop()?.toLowerCase() ?? "";
  return ["png", "svg", "pdf"].includes(ext) ? ext : null;
}

export function minQuantity(type: string) {
  return giftPlans.find((p) => p.id === type)?.minQuantity ?? 1;
}

/** Today in Germany as "2027-01-31". */
export function todayInBerlin() {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(new Date());
}

// Single-line fields end up in email subjects: collapse line breaks and tabs.
const singleLine = (max: number) =>
  z
    .string()
    .max(max)
    .transform((v) => v.replace(/\s+/g, " ").trim());

export const quoteSchema = z
  .object({
    locale: z.enum(["de", "en"]),
    company: singleLine(200).pipe(z.string().min(1)),
    name: singleLine(200).pipe(z.string().min(1)),
    email: z.string().trim().max(254).pipe(z.email()),
    phone: singleLine(60).default(""),
    giftType: z.string().refine((v) => giftTypes.includes(v)),
    quantity: z.coerce.number().int().min(1).max(MAX_GIFT_QUANTITY),
    addOns: z.array(z.string().refine((v) => giftAddOns.some((a) => a.id === v))).max(giftAddOns.length),
    earlyBird: z.boolean(),
    occasion: z.enum(occasions),
    neededBy: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .refine((v) => !Number.isNaN(Date.parse(v)) && v >= todayInBerlin(), "date in the past"),
    message: z.string().trim().max(3000).default(""),
    // Honeypot: hidden from people, bots tend to fill it in.
    website: z.string().max(0).default(""),
  })
  .refine((q) => q.quantity >= minQuantity(q.giftType), { path: ["quantity"] });

export type QuoteRequest = z.output<typeof quoteSchema>;
