"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import type { CaptureResult, ReviewOrder as Order } from "@/lib/checkout";
import { clearCart } from "@/lib/cartStore";
import { DELIVERY_TIME, SELLER, formatPrice, type Locale } from "@/lib/legal";
import { shopColors } from "./CartView";

type State =
  | { step: "loading" }
  | { step: "review"; order: Order }
  | { step: "done"; result: CaptureResult }
  | { step: "error"; error: string };

const ERRORS = ["country", "mismatch", "not_approved", "not_found", "declined", "not_configured"] as const;

function errorKey(error: string | undefined): (typeof ERRORS)[number] | "generic" {
  return ERRORS.find((e) => e === error) ?? "generic";
}

const linkStyle = { textDecoration: "underline", textUnderlineOffset: "3px", color: "#FFFFFF" } as const;

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-8">
      <h2 className="mb-2" style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.1em" }}>
        {title}
      </h2>
      <div style={{ fontSize: "15px", lineHeight: "24px" }}>{children}</div>
    </section>
  );
}

export default function ReviewOrder({ locale }: { locale: Locale }) {
  const t = useTranslations("cart");
  const orderId = useSearchParams().get("order") ?? "";
  const [state, setState] = useState<State>(() =>
    /^[A-Z0-9]{8,32}$/.test(orderId) ? { step: "loading" } : { step: "error", error: "not_found" },
  );
  const [placing, setPlacing] = useState(false);
  const [placeError, setPlaceError] = useState<string | null>(null);
  const money = (cents: number) => formatPrice(cents / 100, locale);

  useEffect(() => {
    if (!/^[A-Z0-9]{8,32}$/.test(orderId)) return;
    let cancelled = false;
    fetch(`/api/checkout/order/${encodeURIComponent(orderId)}`)
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (cancelled) return;
        if (!res.ok) return setState({ step: "error", error: errorKey(data.error) });
        const order = data as Order;
        if (order.status === "COMPLETED") return setState({ step: "done", result: { invoiceNumber: null, email: order.email } });
        if (!order.shipsToGermany) return setState({ step: "error", error: "country" });
        if (!order.amountsMatch) return setState({ step: "error", error: "mismatch" });
        if (order.status !== "APPROVED") return setState({ step: "error", error: "not_approved" });
        setState({ step: "review", order });
      })
      .catch(() => !cancelled && setState({ step: "error", error: "generic" }));
    return () => {
      cancelled = true;
    };
  }, [orderId]);

  const placeOrder = async () => {
    setPlacing(true);
    setPlaceError(null);
    try {
      const res = await fetch("/api/checkout/capture", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale, orderId }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setPlaceError(errorKey(data.error));
        return;
      }
      clearCart();
      setState({ step: "done", result: data as CaptureResult });
      window.scrollTo({ top: 0 });
    } catch {
      setPlaceError("generic");
    } finally {
      setPlacing(false);
    }
  };

  const errorText = (key: string) => t(`errors.${errorKey(key)}`, { email: SELLER.email });

  let content: ReactNode;
  if (state.step === "loading") {
    content = <p role="status">{t("review.loading")}</p>;
  } else if (state.step === "error") {
    content = (
      <div>
        <p role="alert" className="mb-8" style={{ color: "#FFFFFF" }}>
          {errorText(state.error)}
        </p>
        <Link href={`/${locale}/warenkorb`} style={linkStyle}>
          {t("errors.backToCart")}
        </Link>
      </div>
    );
  } else if (state.step === "done") {
    const { invoiceNumber, email } = state.result;
    content = (
      <div role="status">
        <p className="mb-2">
          {invoiceNumber ? t("done.textInvoice", { number: invoiceNumber, email }) : t("done.text", { email })}
        </p>
        <p className="mb-8">{t("done.shipping", { time: DELIVERY_TIME[locale] })}</p>
        <Link
          href={`/${locale}/shop`}
          className="font-button inline-block"
          style={{ backgroundColor: "#D7D5AC", color: "#29291F", padding: "12px 28px", borderRadius: "300px", fontWeight: 600 }}
        >
          {t("done.back")}
        </Link>
      </div>
    );
  } else {
    const { order } = state;
    const a = order.address;
    content = (
      <div>
        <p className="mb-10">{t("review.intro")}</p>
        <div className="grid md:grid-cols-2" style={{ columnGap: "48px" }}>
          <Section title={t("review.address")}>
            {a ? (
              <>
                {[a.name, a.line1, a.line2, `${a.postalCode} ${a.city}`].filter(Boolean).map((line) => (
                  <span key={line} className="block" style={{ color: "#FFFFFF" }}>
                    {line}
                  </span>
                ))}
              </>
            ) : (
              "–"
            )}
          </Section>
          <Section title={t("review.payment")}>
            <span style={{ color: "#FFFFFF" }}>{t("review.paypal")}</span>
            <span className="block mt-4" style={{ fontSize: "13px" }}>
              {t("review.email")} <span style={{ color: "#FFFFFF" }}>{order.email}</span>
            </span>
          </Section>
        </div>
        <Link href={`/${locale}/warenkorb`} className="inline-block mb-10" style={{ ...linkStyle, fontSize: "13px" }}>
          {t("review.change")}
        </Link>

        <Section title={t("review.items")}>
          <ul>
            {order.lines.map((l) => (
              <li key={l.key} className="flex justify-between" style={{ gap: "16px", padding: "8px 0", borderBottom: `1px solid ${shopColors.line}` }}>
                <span>
                  <span style={{ color: "#FFFFFF" }}>
                    {l.quantity} × {l.name}
                  </span>
                  {l.variant && <span className="block" style={{ fontSize: "13px" }}>{l.variant}</span>}
                </span>
                <span style={{ color: "#FFFFFF", whiteSpace: "nowrap" }}>{money(l.lineCents)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-4">
            <div className="flex justify-between">
              <dt>{t("subtotal")}</dt>
              <dd>{money(order.subtotalCents)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>{t("shipping")}</dt>
              <dd>{order.shippingCents ? money(order.shippingCents) : t("free")}</dd>
            </div>
            <div className="flex justify-between mt-2" style={{ color: "#FFFFFF", fontSize: "18px", fontWeight: 700 }}>
              <dt>{t("total")}</dt>
              <dd data-testid="review-total">{money(order.totalCents)}</dd>
            </div>
          </dl>
          <p className="mt-1" style={{ fontSize: "12px", color: shopColors.muted }}>
            {t("noVat")}
          </p>
        </Section>

        <p className="mb-6" style={{ fontSize: "13px", lineHeight: "20px" }}>
          {t.rich("review.terms", {
            terms: (chunks) => (
              <Link href={`/${locale}/agb`} target="_blank" style={linkStyle}>
                {chunks}
              </Link>
            ),
            withdrawal: (chunks) => (
              <Link href={`/${locale}/widerruf`} target="_blank" style={linkStyle}>
                {chunks}
              </Link>
            ),
          })}
        </p>

        {placeError && (
          <p
            role="alert"
            className="mb-4"
            style={{
              color: "#FFFFFF",
              border: "1px solid rgba(237, 28, 36, 0.6)",
              backgroundColor: "rgba(237, 28, 36, 0.12)",
              borderRadius: "5px",
              padding: "12px 16px",
              fontSize: "14px",
            }}
          >
            {errorText(placeError)}{" "}
            {placeError !== "generic" && (
              <Link href={`/${locale}/warenkorb`} style={linkStyle}>
                {t("errors.backToCart")}
              </Link>
            )}
          </p>
        )}
        <button
          type="button"
          onClick={placeOrder}
          disabled={placing}
          className="font-button w-full md:w-auto"
          style={{
            backgroundColor: "#D7D5AC",
            color: "#29291F",
            padding: "14px 36px",
            borderRadius: "300px",
            fontSize: "16px",
            fontWeight: 700,
            border: "none",
            cursor: placing ? "wait" : "pointer",
            opacity: placing ? 0.6 : 1,
          }}
        >
          {placing ? t("review.ordering") : t("review.order")}
        </button>
      </div>
    );
  }

  return (
    <main className="min-h-screen px-6 py-20" style={{ backgroundColor: shopColors.background }}>
      <div className="max-w-3xl mx-auto font-body" style={{ color: shopColors.text }}>
        <h1 className="font-title font-bold mb-8" style={{ fontSize: "37px", lineHeight: "1.2em", color: shopColors.heading }}>
          {state.step === "done" ? t("done.title") : t("review.title")}
        </h1>
        {content}
      </div>
    </main>
  );
}
