import { expect, test, type Page } from "@playwright/test";

// Own cart (Phase 3): add to cart, shipping rules, review page and checkout API.
// PayPal itself is not called here: CI has no PayPal keys, and the review page
// is tested with mocked API responses.

async function addToCart(page: Page, slug: string) {
  await page.goto(`/de/shop/${slug}`, { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: "In den Warenkorb" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Im Warenkorb" })).toBeVisible();
}

const reviewOrder = {
  id: "TEST1234ABCD",
  status: "APPROVED",
  payerName: "Erika Mustermann",
  email: "erika@example.com",
  address: { name: "Erika Mustermann", line1: "Musterstraße 12", postalCode: "80331", city: "München", countryCode: "DE" },
  lines: [{ key: "calm", name: "Calm", quantity: 1, unitCents: 850, lineCents: 850 }],
  subtotalCents: 850,
  shippingCents: 295,
  totalCents: 1145,
  amountsMatch: true,
  shipsToGermany: true,
};

test.describe("Cart", () => {
  test("the old PayPal no-code cart is gone", async ({ page }) => {
    await page.goto("/de/shop/calm", { waitUntil: "domcontentloaded" });
    await expect(page.locator("paypal-add-to-cart-button, paypal-cart-button")).toHaveCount(0);
    await expect(page.locator('script[src*="paypalobjects.com/ncp/cart"]')).toHaveCount(0);
  });

  test("one soap costs 2,95 € shipping; from 15 € shipping is free", async ({ page }) => {
    await addToCart(page, "calm");
    await expect(page.getByTestId("cart-button").first()).toContainText("(1)");
    await page.goto("/de/warenkorb");
    await expect(page.getByTestId("shipping")).toHaveText("2,95 €");
    await expect(page.getByTestId("total")).toHaveText("11,45 €");
    await expect(page.getByTestId("free-shipping")).toHaveText("Noch 6,50 € bis zum kostenlosen Versand");

    await page.getByRole("button", { name: "Menge erhöhen: Calm" }).click();
    await expect(page.getByTestId("shipping")).toHaveText("kostenlos");
    await expect(page.getByTestId("total")).toHaveText("17,00 €");
    await expect(page.getByTestId("free-shipping")).toHaveText("Ihre Bestellung wird kostenlos versendet.");

    // The cart survives a reload
    await page.reload();
    await expect(page.getByTestId("total")).toHaveText("17,00 €");

    await page.getByRole("button", { name: "Entfernen" }).click();
    await expect(page.getByText("Ihr Warenkorb ist leer.")).toBeVisible();
    await expect(page.getByTestId("cart-button").first()).toContainText("(0)");
  });

  test("at most 5 of each product", async ({ page }) => {
    await page.goto("/de/shop/calm", { waitUntil: "domcontentloaded" });
    await expect(page.locator("#quantity option")).toHaveCount(5);
    await page.locator("#quantity").selectOption("5");
    await page.getByRole("button", { name: "In den Warenkorb" }).click();
    await page.getByRole("button", { name: "In den Warenkorb" }).click();
    await page.goto("/de/warenkorb");
    await expect(page.getByTestId("cart-line")).toContainText("5");
    await expect(page.getByTestId("total")).toHaveText("42,50 €");
    await expect(page.getByRole("button", { name: "Menge erhöhen: Calm" })).toBeDisabled();
  });

  test("an older saved cart with more than 5 is capped at 5", async ({ page }) => {
    await page.goto("/de/warenkorb");
    await page.evaluate(() => localStorage.setItem("adama-cart-v1", JSON.stringify([{ slug: "calm", quantity: 8 }])));
    await page.reload();
    await expect(page.getByTestId("total")).toHaveText("42,50 €");
  });

  test("Christmas Duo needs two soaps; same pair in any order is one line", async ({ page }) => {
    await page.goto("/de/shop/adama-christmas-duo", { waitUntil: "domcontentloaded" });
    await page.getByRole("button", { name: "In den Warenkorb" }).click();
    await expect(page.getByText("Bitte wählen Sie zwei Seifen.")).toBeVisible();

    await page.locator("#scent-0").selectOption("sunny-sage");
    await page.locator("#scent-1").selectOption("calm");
    await page.getByRole("button", { name: "In den Warenkorb" }).click();
    await page.locator("#scent-0").selectOption("calm");
    await page.locator("#scent-1").selectOption("sunny-sage");
    await page.getByRole("button", { name: "In den Warenkorb" }).click();

    await page.goto("/de/warenkorb");
    await expect(page.getByTestId("cart-line")).toHaveCount(1);
    await expect(page.getByTestId("cart-line")).toContainText("Calm + Sunny Sage");
    await expect(page.getByTestId("total")).toHaveText("39,98 €");
  });

  test("sold-out Forest cannot be bought, alone or in the Duo", async ({ page }) => {
    await page.goto("/en/shop/forest", { waitUntil: "domcontentloaded" });
    await expect(page.getByText("Out of Stock").first()).toBeVisible();
    await expect(page.getByRole("button", { name: "Add to Cart" })).toHaveCount(0);

    await page.goto("/en/shop/adama-christmas-duo", { waitUntil: "domcontentloaded" });
    await expect(page.locator("#scent-0 option[value=forest]")).toHaveCount(0);

    // Carts saved before Forest sold out drop those lines.
    await page.goto("/en/warenkorb");
    await page.evaluate(() =>
      localStorage.setItem(
        "adama-cart-v1",
        JSON.stringify([
          { slug: "forest", quantity: 1 },
          { slug: "adama-christmas-duo", quantity: 1, scents: ["calm", "forest"] },
        ]),
      ),
    );
    await page.reload();
    await expect(page.getByTestId("cart-line")).toHaveCount(0);
  });

  test("English cart shows English prices and texts", async ({ page }) => {
    await page.goto("/en/shop/calm", { waitUntil: "domcontentloaded" });
    await page.getByRole("button", { name: "Add to Cart" }).click();
    await page.goto("/en/warenkorb");
    await expect(page.getByRole("heading", { name: "Shopping cart" })).toBeVisible();
    await expect(page.getByTestId("total")).toHaveText("€11.45");
    await expect(page.getByTestId("free-shipping")).toHaveText("€6.50 more for free shipping");
  });
});

test.describe("Review page (Zahlungspflichtig bestellen)", () => {
  test("shows the order and places it with one click", async ({ page }) => {
    let captured: unknown = null;
    await page.route("**/api/checkout/order/TEST1234ABCD", (route) => route.fulfill({ json: reviewOrder }));
    await page.route("**/api/checkout/capture", async (route) => {
      captured = route.request().postDataJSON();
      await route.fulfill({ json: { email: "erika@example.com" } });
    });
    await addToCart(page, "calm");
    await page.goto("/de/kasse?order=TEST1234ABCD");
    await expect(page.getByRole("heading", { name: "Bestellung prüfen" })).toBeVisible();
    await expect(page.getByText("Musterstraße 12")).toBeVisible();
    await expect(page.getByTestId("review-total")).toHaveText("11,45 €");
    await expect(page.getByRole("link", { name: "AGB" }).first()).toBeVisible();

    await page.getByRole("button", { name: "Zahlungspflichtig bestellen" }).click();
    await expect(page.getByRole("heading", { name: "Vielen Dank für Ihre Bestellung!" })).toBeVisible();
    await expect(page.getByText(/Bestellbestätigung an erika@example\.com/)).toBeVisible();
    expect(captured).toEqual({ locale: "de", orderId: "TEST1234ABCD" });
    // Cart is emptied after the order
    await expect(page.getByTestId("cart-button").first()).toContainText("(0)");
  });

  test("blocks delivery outside Germany", async ({ page }) => {
    await page.route("**/api/checkout/order/TEST1234ABCD", (route) =>
      route.fulfill({ json: { ...reviewOrder, shipsToGermany: false } }),
    );
    await page.goto("/de/kasse?order=TEST1234ABCD");
    await expect(page.locator("main").getByRole("alert")).toContainText("nur innerhalb Deutschlands");
    await expect(page.getByRole("button", { name: "Zahlungspflichtig bestellen" })).toHaveCount(0);
  });

  test("shows PayPal's decline and a way back to the cart", async ({ page }) => {
    await page.route("**/api/checkout/order/TEST1234ABCD", (route) => route.fulfill({ json: reviewOrder }));
    await page.route("**/api/checkout/capture", (route) =>
      route.fulfill({ status: 402, json: { error: "declined" } }),
    );
    await page.goto("/en/kasse?order=TEST1234ABCD");
    await page.getByRole("button", { name: "Place order and pay" }).click();
    await expect(page.locator("main").getByRole("alert")).toContainText("PayPal declined the payment");
    await expect(page.locator("main").getByRole("alert").getByRole("link", { name: "Back to cart" })).toBeVisible();
  });

  test("missing order id shows an error", async ({ page }) => {
    await page.goto("/de/kasse");
    await expect(page.locator("main").getByRole("alert")).toContainText("nicht gefunden");
  });
});

test.describe("Checkout API", () => {
  test("rejects invalid carts", async ({ request }) => {
    const res = await request.post("/api/checkout/order", { data: { locale: "de", lines: [] } });
    expect(res.status()).toBe(400);
    const bad = await request.post("/api/checkout/order", {
      data: { locale: "de", lines: [{ slug: "calm", quantity: 6 }] },
    });
    expect(bad.status()).toBe(400);
  });

  test("capture rejects malformed order ids", async ({ request }) => {
    const res = await request.post("/api/checkout/capture", { data: { locale: "de", orderId: "../../x" } });
    expect(res.status()).toBe(400);
  });

  test("there is no automatic invoice page", async ({ request }) => {
    const res = await request.get("/api/admin/rechnungsnummer");
    expect(res.status()).toBe(404);
  });
});

test.describe("Shipping texts", () => {
  test("shipping page and AGB state 2,95 € and free from 15 €", async ({ page }) => {
    await page.goto("/de/versand");
    await expect(page.getByText(/2,95 € Versandkosten pro Bestellung/)).toBeVisible();
    await expect(page.getByText(/Ab einem Bestellwert von 15 €/)).toBeVisible();
    await page.goto("/de/agb");
    await expect(page.getByText(/„Zahlungspflichtig bestellen“ geben Sie ein verbindliches Angebot/)).toBeVisible();
  });
});

test.describe("Back button on product pages", () => {
  test("goes back to the home page after opening a product from there", async ({ page }) => {
    await page.goto("/de");
    await page.locator('a[href^="/de/shop/"]:visible').first().click();
    await expect(page).toHaveURL(/\/de\/shop\/[a-z-]+$/);
    await page.getByRole("link", { name: "Zurück" }).click();
    await expect(page).toHaveURL(/\/de\/?$/);
  });

  test("direct visitors are taken to the home page", async ({ page }) => {
    await page.goto("/en/shop/forest", { waitUntil: "domcontentloaded" });
    await page.getByRole("link", { name: "Back" }).click();
    await expect(page).toHaveURL(/\/en\/?$/);
  });
});
