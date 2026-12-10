"use client";

import Link from "next/link";
import { useTranslations, useLocale } from "next-intl";
import ProductCard from "@/components/ProductCard";
import { products } from "@/data/products";

export default function ShopPage() {
  const t = useTranslations("shop");
  const locale = useLocale();

  return (
    <div
      className="relative max-w-[980px] mx-auto px-6 lg:px-8"
      style={{
        paddingTop: "48px",
        paddingBottom: "64px",
        backgroundColor: "rgb(254, 250, 241)",
      }}
    >
      {/* Close: back to the carousel on the home page */}
      <Link
        href={`/${locale}#shop`}
        aria-label={t("close")}
        title={t("close")}
        className="absolute top-4 right-4 lg:right-6 flex items-center justify-center rounded-full transition-colors duration-300 hover:bg-black/10"
        style={{
          width: "44px",
          height: "44px",
          color: "rgb(64, 63, 43)",
          fontSize: "32px",
          lineHeight: 1,
        }}
      >
        <span aria-hidden="true">×</span>
      </Link>

      <h1
        className="font-title font-bold mb-12"
        style={{
          fontSize: "79px",
          lineHeight: "1em",
          color: "rgb(64, 63, 43)",
          letterSpacing: "-0.02em",
        }}
      >
        {t("pageTitle")}
      </h1>

      <div
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        style={{ gap: "24px" }}
      >
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
