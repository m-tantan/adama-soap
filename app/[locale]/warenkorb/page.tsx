import CartView from "@/components/cart/CartView";
import { asLocale } from "@/lib/legal";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return {
    title: locale === "de" ? "Warenkorb | Adama Soaps" : "Shopping cart | Adama Soaps",
    robots: { index: false },
  };
}

export default async function CartPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <CartView locale={asLocale(locale)} />;
}
