// PayPal's no-code cart script (cart.js) is added by next/script after hydration,
// so when a component mounts the <script> tag may not exist yet and its "load"
// event can't be awaited reliably. Instead, wait until window.cartPaypal exists.

declare global {
  interface Window {
    cartPaypal?: {
      AddToCart: (config: { id: string }) => void;
      Cart: (config: { id: string }) => void;
    };
  }
}

type CartPaypal = NonNullable<Window["cartPaypal"]>;

/** Calls `ready` once PayPal's cart script has loaded. Returns a cancel function. */
export function onPayPalCartReady(ready: (cartPaypal: CartPaypal) => void, timeoutMs = 30_000) {
  if (window.cartPaypal) {
    ready(window.cartPaypal);
    return () => {};
  }
  const started = Date.now();
  const timer = window.setInterval(() => {
    if (window.cartPaypal) {
      window.clearInterval(timer);
      ready(window.cartPaypal);
    } else if (Date.now() - started > timeoutMs) {
      window.clearInterval(timer);
    }
  }, 100);
  return () => window.clearInterval(timer);
}
