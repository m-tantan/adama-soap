"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useCart } from "@/lib/cartStore";

/** Header button with the number of items; opens the cart page. */
export default function CartButton() {
  const locale = useLocale();
  const t = useTranslations("cart");
  const count = useCart().reduce((sum, line) => sum + line.quantity, 0);

  return (
    <Link
      href={`/${locale}/warenkorb`}
      aria-label={t("button", { count })}
      data-testid="cart-button"
      className="inline-flex items-center font-button transition-opacity duration-300 hover:opacity-80"
      style={{
        gap: "10px",
        height: "42px",
        padding: "0 22px",
        borderRadius: "6px",
        backgroundColor: "#000000",
        color: "#FFFFFF",
        fontSize: "15px",
        fontWeight: 700,
      }}
    >
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="9" cy="20" r="1.4" />
        <circle cx="18" cy="20" r="1.4" />
        <path d="M2 3h3l2.6 12.2a1.6 1.6 0 0 0 1.6 1.3h8.9a1.6 1.6 0 0 0 1.6-1.2L22 7H6" />
      </svg>
      <span>({count})</span>
    </Link>
  );
}
