import { z } from "zod";
import { MAX_QUANTITY, SCENTS } from "./shop";

// Request bodies of the checkout API, shared by the cart (browser) and the server.

export const cartRequestSchema = z.object({
  locale: z.enum(["de", "en"]),
  lines: z
    .array(
      z.object({
        slug: z.string().min(1).max(64),
        quantity: z.number().int().min(1).max(MAX_QUANTITY),
        scents: z.tuple([z.enum(SCENTS), z.enum(SCENTS)]).optional(),
      }),
    )
    .min(1)
    .max(20),
});

export const captureRequestSchema = z.object({
  locale: z.enum(["de", "en"]),
  orderId: z.string().regex(/^[A-Z0-9]{8,32}$/),
});

/** What the review page shows. */
export interface ReviewOrder {
  id: string;
  status: string;
  payerName: string;
  email: string;
  address: { name: string; line1: string; line2?: string; postalCode: string; city: string; countryCode: string } | null;
  lines: { key: string; name: string; variant?: string; quantity: number; unitCents: number; lineCents: number }[];
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  amountsMatch: boolean;
  shipsToGermany: boolean;
}

export interface CaptureResult {
  invoiceNumber: string | null;
  email: string;
  alreadyCompleted?: boolean;
}

export type CheckoutError =
  | "not_configured"
  | "invalid"
  | "empty"
  | "not_found"
  | "not_approved"
  | "mismatch"
  | "country"
  | "declined"
  | "failed";
