import { Suspense } from "react";
import ReviewOrder from "@/components/cart/ReviewOrder";
import { asLocale } from "@/lib/legal";

// Review page after PayPal: the order is placed here with "Zahlungspflichtig bestellen".

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return {
    title: locale === "de" ? "Bestellung prüfen | Adama Soaps" : "Review your order | Adama Soaps",
    robots: { index: false },
  };
}

export default async function CheckoutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return (
    <Suspense>
      <ReviewOrder locale={asLocale(locale)} />
    </Suspense>
  );
}
