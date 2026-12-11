"use client";

import { useSyncExternalStore } from "react";
import { MAX_QUANTITY, lineKey, normalizeLine, type CartLine } from "./shop";

// The cart lives in localStorage so it survives reloads and is shared between tabs.
// Components read it with useCart(); the server never sees this cart: it
// recalculates prices from data/products.ts at checkout.

const STORAGE_KEY = "adama-cart-v1";
const EMPTY: CartLine[] = [];

const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedLines: CartLine[] = EMPTY;

function read(): CartLine[] {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return cachedLines;
  }
  if (raw === cachedRaw) return cachedLines;
  cachedRaw = raw;
  try {
    const parsed = raw ? (JSON.parse(raw) as CartLine[]) : [];
    cachedLines = Array.isArray(parsed)
      ? parsed.map((l) => normalizeLine(l)).filter((l): l is CartLine => l !== null)
      : EMPTY;
  } catch {
    cachedLines = EMPTY;
  }
  return cachedLines;
}

function write(lines: CartLine[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  } catch {
    // Private mode / storage full: keep the cart in memory for this page.
    cachedRaw = null;
    cachedLines = lines;
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useCart() {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function addToCart(line: CartLine) {
  const normalized = normalizeLine(line);
  if (!normalized) return;
  const key = lineKey(normalized);
  const lines = read();
  const existing = lines.find((l) => lineKey(l) === key);
  write(
    existing
      ? lines.map((l) =>
          lineKey(l) === key ? { ...l, quantity: Math.min(MAX_QUANTITY, l.quantity + normalized.quantity) } : l,
        )
      : [...lines, normalized],
  );
}

export function setQuantity(key: string, quantity: number) {
  const lines = read();
  write(
    quantity < 1
      ? lines.filter((l) => lineKey(l) !== key)
      : lines.map((l) => (lineKey(l) === key ? { ...l, quantity: Math.min(MAX_QUANTITY, quantity) } : l)),
  );
}

export function removeFromCart(key: string) {
  write(read().filter((l) => lineKey(l) !== key));
}

export function clearCart() {
  write([]);
}
