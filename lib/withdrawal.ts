import { z } from "zod";

// Shared between the withdrawal form (client) and POST /api/withdrawal (server).
// No reasons for the withdrawal may be required (§ 356a BGB).

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v ? v : undefined));

// Single-line fields end up in email subjects: collapse line breaks and tabs.
const singleLine = (max: number) =>
  z
    .string()
    .max(max)
    .transform((v) => v.replace(/\s+/g, " ").trim());

export const withdrawalSchema = z.object({
  locale: z.enum(["de", "en"]),
  name: singleLine(200).pipe(z.string().min(1)),
  email: z.string().trim().max(254).pipe(z.email()),
  orderRef: singleLine(200)
    .optional()
    .transform((v) => (v ? v : undefined)),
  orderDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .refine((v) => !Number.isNaN(Date.parse(v)), "invalid date"),
  items: optionalText(2000),
  message: optionalText(4000),
  // Honeypot: hidden from people, bots tend to fill it in.
  website: z.string().max(0).optional(),
});

export type WithdrawalInput = z.input<typeof withdrawalSchema>;
export type Withdrawal = z.output<typeof withdrawalSchema>;

export interface WithdrawalReceipt {
  receivedDate: string;
  receivedTime: string;
  email: string;
}

/** "2026-12-05" → "05.12.2026" (de) or "5 December 2026" (en). */
export function formatOrderDate(isoDate: string, locale: "de" | "en") {
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Intl.DateTimeFormat(locale === "de" ? "de-DE" : "en-GB", {
    day: locale === "de" ? "2-digit" : "numeric",
    month: locale === "de" ? "2-digit" : "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}
