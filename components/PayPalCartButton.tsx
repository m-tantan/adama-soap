"use client";

import { useEffect } from "react";
import { onPayPalCartReady } from "@/lib/paypalCart";

export default function PayPalCartButton() {
  useEffect(() => onPayPalCartReady((cartPaypal) => cartPaypal.Cart({ id: "pp-view-cart" })), []);

  // paypal-cart-button is a PayPal web component registered by cart.js
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const CartButton = "paypal-cart-button" as any;
  return <CartButton data-id="pp-view-cart" />;
}
