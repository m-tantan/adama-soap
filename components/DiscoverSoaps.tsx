"use client";

import Link from "next/link";
import { useTranslations, useLocale } from "next-intl";
import BestSellersCarousel from "@/components/BestSellersCarousel";
import { products } from "@/data/products";

export default function DiscoverSoaps() {
  const t = useTranslations();
  const locale = useLocale();

  // Carousel opens on the first three: Forest, Vibrant and the Christmas Duo
  const featuredOrder = ["forest", "vibrant-lemon-grass", "adama-christmas-duo"];
  const bestSellers = [
    ...featuredOrder
      .map((slug) => products.find((p) => p.slug === slug))
      .filter((p): p is (typeof products)[number] => Boolean(p)),
    ...products.filter((p) => !featuredOrder.includes(p.slug)),
  ];

  // Phones stack the cards, so the Christmas Duo goes on top there
  const isDuo = (p: (typeof products)[number]) =>
    p.slug === "adama-christmas-duo";
  const mobileBestSellers = [
    ...bestSellers.filter(isDuo),
    ...bestSellers.filter((p) => !isDuo(p)),
  ];

  return (
    <section
      id="shop"
      className="scroll-mt-24"
      style={{
        paddingTop: "64px",
        paddingBottom: "64px",
        backgroundColor: "#4D4B36",
      }}
    >
      <div className="max-w-[980px] mx-auto px-6 lg:px-8">
        <div className="flex justify-between items-center mb-12">
          <h2
            className="font-title font-bold"
            style={{
              fontSize: "55px",
              lineHeight: "1.2em",
              color: "#FFFFFF",
              letterSpacing: "-0.02em",
            }}
          >
            {t("shop.title")}
          </h2>
          <Link
            href={`/${locale}/shop`}
            className="font-heading transition-opacity duration-300 hover:opacity-70"
            style={{
              fontSize: "17px",
              color: "#FFFFFF",
              fontWeight: "600",
              textDecoration: "underline",
            }}
          >
            {t("shop.exploreShop")}
          </Link>
        </div>
        <div className="md:hidden">
          <BestSellersCarousel products={mobileBestSellers} />
        </div>
        <div className="hidden md:block">
          <BestSellersCarousel products={bestSellers} />
        </div>
      </div>
    </section>
  );
}
