'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useLocale, useTranslations, useMessages } from "next-intl";
import { Product } from "@/types";
import { useState } from "react";
import PriceInfo, { usePriceFormatter } from "./PriceInfo";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const [imageIndex, setImageIndex] = useState(0);
  const locale = useLocale();
  const t = useTranslations("ribbons");
  const tProduct = useTranslations("product");
  const messages = useMessages() as any;
  const formatPrice = usePriceFormatter();
  const localizedAvailableFrom =
    messages?.products?.[product.slug]?.availableFrom || product.availableFrom;

  return (
    <Link
      href={`/${locale}/shop/${product.slug}`}
      className="group block"
      onMouseEnter={() => setImageIndex(1)}
      onMouseLeave={() => setImageIndex(0)}
    >
      <div
        className="relative bg-neutral-white overflow-hidden mb-3"
        style={{
          aspectRatio: "1",
          borderRadius: "5px",
          boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)",
        }}
      >
        {!product.inStock ? (
          <div
            className="absolute z-10 font-button"
            style={{
              top: "12px",
              left: "12px",
              backgroundColor: "rgb(64, 63, 43)",
              color: "rgb(255, 255, 255)",
              padding: "6px 12px",
              fontSize: "14px",
              lineHeight: "16px",
              borderRadius: "300px",
              fontWeight: "600",
              textTransform: "uppercase",
              letterSpacing: "0.5px",
            }}
          >
            {tProduct("outOfStock")}
          </div>
        ) : (
          product.ribbon && (
            <div
              className="absolute z-10 font-button"
              style={{
                top: "12px",
                left: "12px",
                backgroundColor:
                  product.ribbon === "Sale"
                    ? "rgb(237, 28, 36)"
                    : product.ribbon === "New"
                      ? "rgb(128, 21, 232)"
                      : product.ribbon === "Special Offer"
                        ? "rgb(180, 130, 0)"
                        : "rgb(0, 0, 0)",
                color: "rgb(255, 255, 255)",
                padding: "6px 12px",
                fontSize: "14px",
                lineHeight: "16px",
                borderRadius: "300px",
                fontWeight: "600",
                textTransform: "uppercase",
                letterSpacing: "0.5px",
              }}
            >
              {product.ribbon === "Sale"
                ? t("sale")
                : product.ribbon === "New"
                  ? t("new")
                  : product.ribbon === "Special Offer"
                    ? t("specialOffer")
                    : t("bestSeller")}
            </div>
          )
        )}
        <Image
          src={product.images[imageIndex] || product.images[0]}
          alt={`${product.name} - handmade vegan coffee soap with recycled coffee grounds from Munich`}
          fill
          className="object-cover transition-all duration-400"
          style={{
            transform: imageIndex === 1 ? "scale(1.05)" : "scale(1)",
            opacity: product.inStock ? 1 : 0.6,
          }}
        />
      </div>

      <h3
        className="font-heading mb-2"
        style={{
          fontSize: "17px",
          lineHeight: "1.5em",
          color: "rgb(64, 63, 43)",
          fontWeight: "600",
        }}
      >
        {product.name}
      </h3>

      <div className="flex items-center" style={{ gap: "8px" }}>
        {product.salePrice ? (
          <>
            <span
              className="line-through font-body"
              style={{
                fontSize: "15px",
                color: "rgb(95, 95, 95)",
              }}
            >
              {formatPrice(product.price)}
            </span>
            <span
              className="font-heading"
              style={{
                fontSize: "17px",
                color: "rgb(237, 28, 36)",
                fontWeight: "700",
              }}
            >
              {formatPrice(product.salePrice)}
            </span>
          </>
        ) : (
          <span
            className="font-heading"
            style={{
              fontSize: "17px",
              color: "rgb(64, 63, 43)",
              fontWeight: "700",
            }}
          >
            {formatPrice(product.price)}
          </span>
        )}
      </div>

      <PriceInfo product={product} color="rgb(95, 95, 95)" />

      {localizedAvailableFrom && (
        <p
          className="font-body"
          style={{
            fontSize: "13px",
            color: "rgb(128, 21, 232)",
            marginTop: "4px",
          }}
        >
          🗓 {localizedAvailableFrom}
        </p>
      )}
    </Link>
  );
}
