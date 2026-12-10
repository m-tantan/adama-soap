import { test, expect } from "@playwright/test";

const legalPages = {
  de: [
    ["impressum", "Impressum"],
    ["datenschutz", "Datenschutzerklärung"],
    ["agb", "Allgemeine Geschäftsbedingungen (AGB)"],
    ["versand", "Versand & Lieferung"],
    ["widerruf", "Widerrufsbelehrung"],
    ["vertrag-widerrufen", "Vertrag widerrufen"],
  ],
  en: [
    ["impressum", "Legal Notice"],
    ["datenschutz", "Privacy Policy"],
    ["agb", "Terms and Conditions"],
    ["versand", "Shipping & delivery"],
    ["widerruf", "Right of withdrawal"],
    ["vertrag-widerrufen", "Withdraw from contract"],
  ],
} as const;

test.describe("Legal pages", () => {
  for (const [locale, pages] of Object.entries(legalPages)) {
    for (const [path, title] of pages) {
      test(`/${locale}/${path} renders its heading`, async ({ page }) => {
        const res = await page.goto(`/${locale}/${path}`);
        expect(res?.status()).toBe(200);
        await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
      });
    }
  }

  test("Impressum no longer links to the EU ODR platform", async ({ page }) => {
    await page.goto("/de/impressum");
    await expect(page.getByText("Verbraucherstreitbeilegung")).toBeVisible();
    await expect(page.locator('a[href*="ec.europa.eu/consumers/odr"]')).toHaveCount(0);
  });

  test("Widerruf page offers the PDF form and the online withdrawal", async ({ page }) => {
    await page.goto("/de/widerruf");
    await expect(page.locator('a[href="/muster-widerrufsformular.pdf"]')).toBeVisible();
    const pdf = await page.request.get("/muster-widerrufsformular.pdf");
    expect(pdf.status()).toBe(200);
    expect(pdf.headers()["content-type"]).toContain("application/pdf");
  });
});

test.describe("Footer legal links", () => {
  test("German footer lists every legal page and the withdraw button", async ({ page }) => {
    await page.goto("/de/");
    const footer = page.locator("footer");
    for (const [name, href] of [
      ["Impressum", "/de/impressum"],
      ["Datenschutz", "/de/datenschutz"],
      ["AGB", "/de/agb"],
      ["Versand", "/de/versand"],
      ["Widerrufsbelehrung", "/de/widerruf"],
      ["Vertrag widerrufen", "/de/vertrag-widerrufen"],
    ]) {
      await expect(footer.getByRole("link", { name, exact: true })).toHaveAttribute("href", href);
    }
  });

  test("English footer shows the withdraw button", async ({ page }) => {
    await page.goto("/en/shop");
    await expect(
      page.locator("footer").getByRole("link", { name: "Withdraw from contract" }),
    ).toHaveAttribute("href", "/en/vertrag-widerrufen");
  });
});

test.describe("Price information", () => {
  test("shop cards show only the price; details are on the product page", async ({ page }) => {
    await page.goto("/de/shop");
    await expect(page.getByText("8,50 €").first()).toBeVisible();
    await expect(page.getByText(/\/ 1 kg/)).toHaveCount(0);
    await expect(page.getByText(/§ 19 UStG/)).toHaveCount(0);
  });

  test("product page shows price per kg and the § 19 UStG note (DE)", async ({ page }) => {
    await page.goto("/de/shop/calm", { waitUntil: "domcontentloaded" });
    await expect(page.getByText(/85,00\s€ \/ 1 kg/)).toBeVisible();
    await expect(page.getByText(/Kein Ausweis der USt\. gem\. § 19 UStG/)).toBeVisible();
    await expect(page.getByText("Inhalt: 100 g")).toBeVisible();
  });

  // Product pages load PayPal's cart script; don't wait for third-party scripts.
  test("Duo shows price per kg for 200 g", async ({ page }) => {
    await page.goto("/de/shop/adama-christmas-duo", { waitUntil: "domcontentloaded" });
    await expect(page.getByText(/99,95\s€ \/ 1 kg/)).toBeVisible();
  });

  test("Bundle shows its contents instead of a price per kg", async ({ page }) => {
    await page.goto("/de/shop/adama-bundle", { waitUntil: "domcontentloaded" });
    await expect(page.getByText("Inhalt: 2 × 100 g Seife + Holzschale").first()).toBeVisible();
    await expect(page.getByText(/\/ 1 kg/)).toHaveCount(0);
  });

  test("product page shows net weight, price line and order notice (EN)", async ({ page }) => {
    await page.goto("/en/shop/calm", { waitUntil: "domcontentloaded" });
    await expect(page.getByText(/€85\.00 \/ 1 kg/)).toBeVisible();
    await expect(page.getByText("Net weight: 100 g")).toBeVisible();
    await expect(page.getByText(/By clicking the PayPal button you place a paid order/)).toBeVisible();
    await expect(page.getByRole("link", { name: "free shipping" })).toHaveAttribute("href", "/en/versand");
  });
});

test.describe("Online withdrawal (Vertrag widerrufen)", () => {
  test("two-step form submits and shows the receipt time", async ({ page }) => {
    let sent: Record<string, unknown> | null = null;
    await page.route("**/api/withdrawal", async (route) => {
      sent = route.request().postDataJSON();
      await route.fulfill({
        contentType: "application/json",
        body: JSON.stringify({ receivedDate: "10.12.2026", receivedTime: "14:32", email: "erika@example.com" }),
      });
    });

    await page.goto("/de/vertrag-widerrufen");
    await page.getByLabel("Ihr Name").fill("Erika Mustermann");
    await page.getByLabel("E-Mail-Adresse für die Eingangsbestätigung").fill("erika@example.com");
    await page.getByLabel("Bestelldatum").fill("2026-12-05");
    await page.getByRole("button", { name: "Weiter" }).click();

    // Review step: data read-only, separate confirm button
    await expect(page.getByText("Erika Mustermann")).toBeVisible();
    await expect(page.getByText("gesamte Bestellung", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Widerruf bestätigen" }).click();

    await expect(page.getByText(/am 10\.12\.2026 um 14:32 Uhr bei uns eingegangen/)).toBeVisible();
    expect(sent).toMatchObject({ locale: "de", name: "Erika Mustermann", orderDate: "2026-12-05" });
  });

  test("required fields block the first step", async ({ page }) => {
    await page.goto("/en/vertrag-widerrufen");
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(page.getByRole("button", { name: "Confirm withdrawal" })).toHaveCount(0);
  });

  test("shows an email fallback when sending fails", async ({ page }) => {
    await page.route("**/api/withdrawal", (route) =>
      route.fulfill({ status: 502, contentType: "application/json", body: '{"error":"email_failed"}' }),
    );
    await page.goto("/en/vertrag-widerrufen");
    await page.getByLabel("Your name").fill("Jane Doe");
    await page.getByLabel("Email address for the acknowledgement of receipt").fill("jane@example.com");
    await page.getByLabel("Order date").fill("2026-12-01");
    await page.getByRole("button", { name: "Continue" }).click();
    await page.getByRole("button", { name: "Confirm withdrawal" }).click();
    await expect(page.getByText(/could not be sent just now/)).toBeVisible();
    await expect(page.getByRole("link", { name: "adamasoaps@gmail.com" })).toBeVisible();
  });

  test("API rejects a request without the required fields", async ({ request }) => {
    const res = await request.post("/api/withdrawal", {
      data: { locale: "de" },
      headers: { "x-forwarded-for": "203.0.113.7" },
    });
    expect(res.status()).toBe(400);
  });
});
