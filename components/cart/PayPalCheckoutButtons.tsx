"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { SELLER } from "@/lib/legal";
import type { CartLine } from "@/lib/shop";

// PayPal buttons (PayPal, card, Apple Pay, …) on the cart page. They only open
// PayPal to choose payment method and address ("Weiter"); the order is placed
// afterwards on our review page with "Zahlungspflichtig bestellen".

interface PayPalButtonsInstance {
  render: (container: HTMLElement) => Promise<void>;
  close?: () => Promise<void>;
}

declare global {
  interface Window {
    paypal?: {
      Buttons: (options: {
        style?: Record<string, string | number>;
        createOrder: () => Promise<string>;
        onApprove: (data: { orderID: string }) => Promise<void> | void;
        onError?: (err: unknown) => void;
      }) => PayPalButtonsInstance;
    };
  }
}

const CLIENT_ID = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID;
let sdkPromise: Promise<void> | null = null;

function loadSdk(locale: "de" | "en") {
  if (window.paypal) return Promise.resolve();
  sdkPromise ??= new Promise<void>((resolve, reject) => {
    const params = new URLSearchParams({
      "client-id": CLIENT_ID ?? "",
      currency: "EUR",
      intent: "capture",
      commit: "false",
      components: "buttons",
      ...(locale === "de" ? { locale: "de_DE" } : {}),
    });
    const script = document.createElement("script");
    script.src = `https://www.paypal.com/sdk/js?${params}`;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      sdkPromise = null;
      script.remove();
      reject(new Error("PayPal SDK failed to load"));
    };
    document.head.appendChild(script);
  });
  return sdkPromise;
}

export default function PayPalCheckoutButtons({ lines, locale }: { lines: CartLine[]; locale: "de" | "en" }) {
  const t = useTranslations("cart");
  const router = useRouter();
  const container = useRef<HTMLDivElement>(null);
  const linesRef = useRef(lines);
  const [error, setError] = useState<string | null>(CLIENT_ID ? null : "unavailable");

  useEffect(() => {
    linesRef.current = lines;
  }, [lines]);

  useEffect(() => {
    if (!CLIENT_ID) return;
    let cancelled = false;
    let buttons: PayPalButtonsInstance | null = null;
    loadSdk(locale)
      .then(() => {
        if (cancelled || !container.current || !window.paypal) return;
        buttons = window.paypal.Buttons({
          style: { layout: "vertical", shape: "pill", color: "gold", label: "paypal", height: 45 },
          createOrder: async () => {
            setError(null);
            const res = await fetch("/api/checkout/order", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ locale, lines: linesRef.current }),
            });
            const data = (await res.json().catch(() => ({}))) as { id?: string; error?: string };
            if (!res.ok || !data.id) {
              setError(data.error === "not_configured" ? "unavailable" : "paypalError");
              throw new Error(data.error ?? "create order failed");
            }
            return data.id;
          },
          onApprove: ({ orderID }) => {
            router.push(`/${locale}/kasse?order=${encodeURIComponent(orderID)}`);
          },
          onError: () => setError((e) => e ?? "paypalError"),
        });
        return buttons.render(container.current);
      })
      .catch(() => {
        if (!cancelled) setError("paypalError");
      });
    return () => {
      cancelled = true;
      buttons?.close?.().catch(() => {});
    };
  }, [locale, router]);

  return (
    <div>
      {error && (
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
          {error === "unavailable" ? t("unavailable", { email: SELLER.email }) : t("paypalError")}
        </p>
      )}
      <div ref={container} data-testid="paypal-buttons" style={{ minHeight: CLIENT_ID ? "120px" : 0 }} />
    </div>
  );
}
