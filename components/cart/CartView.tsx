"use client";

import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { removeFromCart, setQuantity, useCart } from "@/lib/cartStore";
import { DELIVERY_TIME, formatPrice, type Locale } from "@/lib/legal";
import { MAX_QUANTITY, computeTotals } from "@/lib/shop";
import PayPalCheckoutButtons from "./PayPalCheckoutButtons";

export const shopColors = {
  background: "#29291F",
  text: "rgb(207, 203, 192)",
  muted: "rgba(207, 203, 192, 0.7)",
  heading: "#FFFFFF",
  line: "rgba(207, 203, 192, 0.2)",
};

const stepButton = {
  width: "32px",
  height: "32px",
  borderRadius: "300px",
  border: "1px solid rgba(215, 213, 172, 0.4)",
  color: "#FFFFFF",
  fontSize: "18px",
  lineHeight: "1",
  cursor: "pointer",
  background: "transparent",
} as const;

export default function CartView({ locale }: { locale: Locale }) {
  const t = useTranslations("cart");
  const lines = useCart();
  const totals = computeTotals(lines);
  const money = (cents: number) => formatPrice(cents / 100, locale);

  return (
    <main className="min-h-screen px-6 py-20" style={{ backgroundColor: shopColors.background }}>
      <div className="max-w-3xl mx-auto font-body" style={{ color: shopColors.text }}>
        <h1 className="font-title font-bold mb-10" style={{ fontSize: "37px", lineHeight: "1.2em", color: shopColors.heading }}>
          {t("title")}
        </h1>

        {totals.lines.length === 0 ? (
          <div>
            <p className="mb-8" style={{ fontSize: "16px" }}>
              {t("empty")}
            </p>
            <Link
              href={`/${locale}/shop`}
              className="font-button inline-block transition-opacity duration-300 hover:opacity-85"
              style={{ backgroundColor: "#D7D5AC", color: "#29291F", padding: "12px 28px", borderRadius: "300px", fontWeight: 600 }}
            >
              {t("continueShopping")}
            </Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-[1fr_320px]" style={{ gap: "48px" }}>
            {/* Items */}
            <ul aria-label={t("title")}>
              {totals.lines.map((line) => (
                <li
                  key={line.key}
                  data-testid="cart-line"
                  className="flex"
                  style={{ gap: "16px", padding: "20px 0", borderBottom: `1px solid ${shopColors.line}` }}
                >
                  <Link href={`/${locale}/shop/${line.slug}`} className="shrink-0">
                    <Image
                      src={line.product.images[0]}
                      alt={line.name}
                      width={80}
                      height={80}
                      className="object-cover"
                      style={{ width: "80px", height: "80px", borderRadius: "5px" }}
                    />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between" style={{ gap: "12px" }}>
                      <div>
                        <Link href={`/${locale}/shop/${line.slug}`} style={{ color: "#FFFFFF", fontSize: "16px", fontWeight: 600 }}>
                          {line.name}
                        </Link>
                        {line.variant && <p style={{ fontSize: "14px" }}>{line.variant}</p>}
                        <p style={{ fontSize: "13px", color: shopColors.muted }}>{money(line.unitCents)}</p>
                      </div>
                      <p data-testid="line-total" style={{ color: "#FFFFFF", fontSize: "16px", whiteSpace: "nowrap" }}>
                        {money(line.lineCents)}
                      </p>
                    </div>
                    <div className="flex items-center mt-3" style={{ gap: "12px" }}>
                      <button
                        type="button"
                        aria-label={`${t("decrease")}: ${line.name}`}
                        onClick={() => setQuantity(line.key, line.quantity - 1)}
                        style={stepButton}
                      >
                        −
                      </button>
                      <span aria-label={t("quantity")} style={{ color: "#FFFFFF", minWidth: "16px", textAlign: "center" }}>
                        {line.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label={`${t("increase")}: ${line.name}`}
                        onClick={() => setQuantity(line.key, line.quantity + 1)}
                        disabled={line.quantity >= MAX_QUANTITY}
                        style={{ ...stepButton, opacity: line.quantity >= MAX_QUANTITY ? 0.4 : 1 }}
                      >
                        +
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFromCart(line.key)}
                        className="ml-auto transition-opacity duration-300 hover:opacity-70"
                        style={{ fontSize: "13px", textDecoration: "underline", textUnderlineOffset: "3px", background: "none", border: 0, color: shopColors.text, cursor: "pointer" }}
                      >
                        {t("remove")}
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            {/* Summary and payment */}
            <section aria-label={t("total")}>
              <dl style={{ fontSize: "15px" }}>
                <div className="flex justify-between mb-2">
                  <dt>{t("subtotal")}</dt>
                  <dd>{money(totals.subtotalCents)}</dd>
                </div>
                <div className="flex justify-between mb-2">
                  <dt>{t("shipping")}</dt>
                  <dd data-testid="shipping">{totals.shippingCents ? money(totals.shippingCents) : t("free")}</dd>
                </div>
                <div
                  className="flex justify-between pt-3 mt-3"
                  style={{ borderTop: `1px solid ${shopColors.line}`, color: "#FFFFFF", fontSize: "18px", fontWeight: 700 }}
                >
                  <dt>{t("total")}</dt>
                  <dd data-testid="total">{money(totals.totalCents)}</dd>
                </div>
              </dl>
              <p className="mt-2" style={{ fontSize: "12px", color: shopColors.muted }}>
                {t("noVat")}
              </p>
              <p data-testid="free-shipping" className="mt-4" style={{ fontSize: "14px", color: "#FFFFFF" }}>
                {totals.missingForFreeShippingCents > 0
                  ? t("freeShippingMissing", { amount: money(totals.missingForFreeShippingCents) })
                  : t("freeShippingReached")}
              </p>
              <p className="mt-1" style={{ fontSize: "13px" }}>
                {t("delivery", { time: DELIVERY_TIME[locale] })}{" "}
                <Link href={`/${locale}/versand`} style={{ textDecoration: "underline", textUnderlineOffset: "3px" }}>
                  {locale === "de" ? "Versand" : "Shipping"}
                </Link>
              </p>

              <h2 className="mt-8 mb-3" style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.1em" }}>
                {t("payHeading")}
              </h2>
              <p className="mb-4" style={{ fontSize: "13px", lineHeight: "20px" }}>
                {t("payNote")}
              </p>
              <PayPalCheckoutButtons lines={lines} locale={locale} />
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
