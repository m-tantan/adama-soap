import { test, expect } from "@playwright/test";

const legalPages = {
  de: [
    ["impressum", "Impressum"],
    ["datenschutz", "Datenschutzerklärung"],
    ["agb", "Allgemeine Geschäftsbedingungen (AGB)"],
    ["versand", "Versand & Lieferung"],
    ["widerruf", "Vertrag widerrufen"],
  ],
  en: [
    ["impressum", "Legal Notice"],
    ["datenschutz", "Privacy Policy"],
    ["agb", "Terms and Conditions"],
    ["versand", "Shipping & delivery"],
    ["widerruf", "Withdraw from contract"],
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

  test("Impressum has no ODR link or dispute resolution block", async ({ page }) => {
    await page.goto("/de/impressum");
    await expect(page.getByRole("heading", { level: 1, name: "Impressum" })).toBeVisible();
    await expect(page.locator('a[href*="ec.europa.eu/consumers/odr"]')).toHaveCount(0);
    await expect(page.getByText(/Streitbeilegung/)).toHaveCount(0);
  });

  test("AGB sections are numbered § 1 to § 9 without gaps", async ({ page }) => {
    for (const locale of ["de", "en"]) {
      await page.goto(`/${locale}/agb`);
      const headings = await page.locator("main h2").allInnerTexts();
      const numbers = headings.map((h) => Number(h.match(/§\s*(\d+)/)?.[1]));
      expect(numbers).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    }
  });

  test("Widerruf page has the model form text and no PDF download", async ({ page }) => {
    await page.goto("/de/widerruf");
    await expect(page.getByRole("heading", { name: "Muster-Widerrufsformular" })).toBeVisible();
    await expect(page.locator('a[href$=".pdf"]')).toHaveCount(0);
    const pdf = await page.request.get("/muster-widerrufsformular.pdf");
    expect(pdf.status()).toBe(404);
  });
});

test.describe("Footer legal links", () => {
  test("German footer lists every legal page; Vertrag widerrufen opens the withdrawal page", async ({ page }) => {
    await page.goto("/de/");
    const footer = page.locator("footer");
    for (const [name, href] of [
      ["Impressum", "/de/impressum"],
      ["Datenschutz", "/de/datenschutz"],
      ["AGB", "/de/agb"],
      ["Versand", "/de/versand"],
      ["Vertrag widerrufen", "/de/widerruf"],
    ]) {
      await expect(footer.getByRole("link", { name, exact: true })).toHaveAttribute("href", href);
    }
  });

  test("English footer: the withdrawal link is a single plain link", async ({ page }) => {
    await page.goto("/en/shop");
    const footer = page.locator("footer");
    await expect(footer.getByRole("link", { name: "Withdraw from contract" })).toHaveAttribute("href", "/en/widerruf");
    await expect(footer.getByRole("link", { name: /Withdraw|withdrawal/ })).toHaveCount(1);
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
  test("Duo shows its contents instead of a price per kg", async ({ page }) => {
    await page.goto("/de/shop/adama-christmas-duo", { waitUntil: "domcontentloaded" });
    await expect(page.getByText("Inhalt: 2 × 100 g Seife + Geschenkbox mit Stroh").first()).toBeVisible();
    await expect(page.getByText(/\/ 1 kg/)).toHaveCount(0);
  });

  test("product photos stay in view while scrolling (desktop)", async ({ page, isMobile }) => {
    test.skip(isMobile, "single column on phones");
    // Layout check only: keep PayPal's form out so the page height is the same everywhere.
    await page.route(/paypalobjects\.com/, (route) => route.abort());
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/en/shop/calm", { waitUntil: "domcontentloaded" });
    const photo = page.locator("main img").first();
    await expect(photo).toBeVisible();
    // The photo column is sticky below the 100 px header…
    const column = photo.locator("xpath=ancestor::div[contains(@class, 'md:sticky')][1]");
    await expect(column).toHaveCSS("position", "sticky");
    // …so after a short scroll the photo is still fully below the header.
    await page.evaluate(() => window.scrollTo(0, 300));
    await page.waitForTimeout(300);
    const box = await photo.boundingBox();
    expect(box?.y ?? -1).toBeGreaterThanOrEqual(100);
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
    await expect(page.getByText(/You review and complete your order in the cart with “Place order and pay”/)).toBeVisible();
    await expect(page.getByRole("link", { name: "plus shipping" })).toHaveAttribute("href", "/en/versand");
  });
});

test.describe("Online withdrawal (footer link Vertrag widerrufen → /widerruf)", () => {
  test("form sits above the Widerrufsbelehrung and has one button", async ({ page }) => {
    await page.goto("/de/widerruf");
    const form = page.locator("main form");
    await expect(form).toBeVisible();
    await expect(form.getByRole("button")).toHaveCount(1);
    await expect(form.getByRole("button", { name: "Widerruf bestätigen" })).toBeVisible();
    const formY = (await form.boundingBox())!.y;
    const chapterY = (await page.getByRole("heading", { name: "Widerrufsbelehrung", exact: true }).boundingBox())!.y;
    expect(formY).toBeLessThan(chapterY);
    await expect(page.getByRole("link", { name: "E-Mail schreiben" })).toHaveCount(0);
  });

  test("submits and shows the receipt time", async ({ page }) => {
    let sent: Record<string, unknown> | null = null;
    await page.route("**/api/withdrawal", async (route) => {
      sent = route.request().postDataJSON();
      await route.fulfill({
        contentType: "application/json",
        body: JSON.stringify({ receivedDate: "11.12.2026", receivedTime: "14:32", email: "erika@example.com" }),
      });
    });
    await page.goto("/de/widerruf");
    await page.getByLabel("Ihr Name").fill("Erika Mustermann");
    await page.getByLabel("E-Mail-Adresse für die Eingangsbestätigung").fill("erika@example.com");
    await page.getByLabel("Bestelldatum").fill("2026-12-05");
    await page.getByRole("button", { name: "Widerruf bestätigen" }).click();
    await expect(page.getByText(/am 11\.12\.2026 um 14:32 Uhr bei uns eingegangen/)).toBeVisible();
    expect(sent).toMatchObject({ locale: "de", name: "Erika Mustermann", orderDate: "2026-12-05" });
  });

  test("required fields block sending", async ({ page }) => {
    let called = false;
    await page.route("**/api/withdrawal", (route) => {
      called = true;
      return route.abort();
    });
    await page.goto("/en/widerruf");
    await page.getByRole("button", { name: "Confirm withdrawal" }).click();
    await page.waitForTimeout(300);
    expect(called).toBe(false);
  });

  test("shows an email fallback when sending fails", async ({ page }) => {
    await page.route("**/api/withdrawal", (route) =>
      route.fulfill({ status: 502, contentType: "application/json", body: '{"error":"email_failed"}' }),
    );
    await page.goto("/en/widerruf");
    await page.getByLabel("Your name").fill("Jane Doe");
    await page.getByLabel("Email address for the acknowledgement of receipt").fill("jane@example.com");
    await page.getByLabel("Order date").fill("2026-12-01");
    await page.getByRole("button", { name: "Confirm withdrawal" }).click();
    await expect(page.getByText(/could not be sent just now/)).toBeVisible();
    await expect(page.getByRole("alert").getByRole("link", { name: "adamasoaps@gmail.com" })).toBeVisible();
  });

  test("API rejects a request without the required fields", async ({ request }) => {
    const res = await request.post("/api/withdrawal", {
      data: { locale: "de" },
      headers: { "x-forwarded-for": "203.0.113.7" },
    });
    expect(res.status()).toBe(400);
  });

  test("statutory text mentions the online function; hygiene exception stated", async ({ page }) => {
    await page.goto("/de/widerruf");
    await expect(page.getByText(/auch online über die Funktion „Vertrag widerrufen“/)).toBeVisible();
    await expect(page.getByText(/noch ungeöffnet und unbenutzt in ihrer Verpackung/)).toBeVisible();
    await page.goto("/en/widerruf");
    await expect(page.getByText(/still unopened and unused in their packaging/)).toBeVisible();
    await page.goto("/de/agb");
    await expect(page.getByText(/über die Funktion „Vertrag widerrufen“/)).toBeVisible();
  });

  test("old separate withdrawal page stays gone", async ({ page }) => {
    const res = await page.goto("/de/vertrag-widerrufen");
    expect(res?.status()).toBe(404);
  });
});
