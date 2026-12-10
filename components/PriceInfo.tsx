"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import type { Product } from "@/types";
import { DELIVERY_TIME, FREE_SHIPPING, asLocale, formatPrice, pricePerKg } from "@/lib/legal";

/**
 * Legally required line under a price: price per kg (Grundpreis, PAngV),
 * the § 19 UStG note, shipping and delivery time.
 *
 * Inside a link (shop cards, carousel) pass `withLinks={false}`: a link
 * cannot sit inside another link.
 */
export default function PriceInfo({
  product,
  color,
  withLinks = false,
  align = "left",
}: {
  product: Product;
  color: string;
  withLinks?: boolean;
  align?: "left" | "center";
}) {
  const locale = asLocale(useLocale());
  const t = useTranslations("product");
  const price = product.salePrice ?? product.price;

  const parts: string[] = [];
  if (product.contents) {
    parts.push(`${t("netWeight")}: ${product.contents[locale]}`);
  } else {
    parts.push(`${formatPrice(pricePerKg(price, product.weightGrams), locale)} ${t("pricePerKg")}`);
  }
  parts.push(t("noVat"));

  const shippingText = FREE_SHIPPING ? t("freeShipping") : t("plusShipping");
  const delivery = t("deliveryTime", { time: DELIVERY_TIME[locale] });

  return (
    <p
      className="font-body"
      style={{ fontSize: "12px", lineHeight: "18px", color, marginTop: "4px", textAlign: align }}
    >
      {parts.join(" · ")} ·{" "}
      {withLinks ? (
        <Link
          href={`/${locale}/versand`}
          className="transition-opacity duration-300 hover:opacity-70"
          style={{ textDecoration: "underline", textUnderlineOffset: "3px" }}
        >
          {shippingText}
        </Link>
      ) : (
        shippingText
      )}{" "}
      · {delivery}
    </p>
  );
}

/** Formats a product price for the current locale ("8,50 €" / "€8.50"). */
export function usePriceFormatter() {
  const locale = useLocale();
  return (amount: number) => formatPrice(amount, locale);
}
