import { test, expect, type Page } from "./fixtures";
import { estimateGift } from "../data/corporateGifts";
import { openMenuIfMobile, switchLanguage } from "./helpers";

const validRequest = {
  locale: "en",
  company: "Example GmbH",
  name: "Jane Doe",
  email: "jane@example.com",
  giftType: "duo",
  quantity: "20",
  occasion: "clients",
  neededBy: "2099-03-01",
};

async function fillForm(page: Page) {
  const form = page.locator("#quote form");
  await form.getByLabel("Company").fill("Example GmbH");
  await form.getByLabel("Your name").fill("Jane Doe");
  await form.getByLabel("Email").fill("jane@example.com");
  await form.getByLabel("Occasion").selectOption("clients");
  await form.getByLabel("Needed by").fill("2099-03-01");
  return form;
}

test.describe("Gift prices", () => {
  test("volume and early-bird discounts apply to the set, not the extras", () => {
    expect(estimateGift("duo", 99, [], false)?.unitCents).toBe(1750);
    expect(estimateGift("duo", 100, [], false)?.unitCents).toBe(1663);
    expect(estimateGift("duo", 250, [], false)?.unitCents).toBe(1575);
    expect(estimateGift("duo", 250, ["custom-card"], true)).toEqual({
      discountPercent: 15,
      unitCents: 1538,
      totalCents: 384500,
    });
  });

  test("no price below the minimum or for part pieces", () => {
    expect(estimateGift("thank-you", 29, [], false)).toBeNull();
    expect(estimateGift("thank-you", 30, [], false)?.totalCents).toBe(25500);
    expect(estimateGift("premium", 10.5, [], false)).toBeNull();
  });
});

test.describe("Corporate gifts page", () => {
  test("is linked in the menu and shows four sets", async ({ page }) => {
    await page.goto("/en");
    await openMenuIfMobile(page);
    await page.locator("header").getByRole("link", { name: "Corporate gifts" }).click();
    await expect(page).toHaveURL(/\/en\/corporate-gifts\/?$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Gifts your team will actually use.");
    await expect(page.locator("[data-plan]")).toHaveCount(4);
    await expect(page.locator('[data-plan="duo"]')).toContainText("Most popular");
    await expect(page.getByRole("heading", { name: "CE Haus & Gartenservice" })).toBeVisible();
    await expect(page.getByText(/We have never paid for reviews.*we do not check whether each reviewer is a customer/)).toBeVisible();
  });

  test("gift sets have photos to browse", async ({ page }) => {
    await page.goto("/en/corporate-gifts");
    for (const [id, count] of [["thank-you", 2], ["duo", 1], ["grounded", 3], ["premium", 3]] as const) {
      await expect(page.locator(`[data-plan="${id}"] img`)).toHaveCount(count);
    }
    const premium = page.locator('[data-plan="premium"]');
    await premium.getByRole("button", { name: "Next photo" }).click();
    await expect(premium.getByRole("img", { name: "Premium set (2/3)" })).toBeInViewport({ ratio: 0.9 });
    await premium.getByRole("button", { name: "Previous photo" }).click();
    await expect(premium.getByRole("img", { name: "Premium set (1/3)" })).toBeInViewport({ ratio: 0.9 });
  });

  test("the language picker leads to the other address", async ({ page }) => {
    await page.goto("/en/corporate-gifts");
    await switchLanguage(page, "de");
    await expect(page).toHaveURL(/\/de\/firmengeschenke\/?$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Geschenke, die Ihr Team wirklich benutzt.");
    await expect(page.locator('[data-plan="duo"]')).toContainText("17,50");
  });

  for (const path of ["/en/corporate-gifts", "/de/firmengeschenke"]) {
    test(`no sideways scrolling and a working catalogue on ${path}`, async ({ page, request }) => {
      await page.goto(path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
      const href = await page.locator('a[href$=".pdf"]').getAttribute("href");
      const pdf = await request.get(href!);
      expect(pdf.status()).toBe(200);
      expect(pdf.headers()["content-type"]).toContain("pdf");
    });
  }

  test("calculator blocks small quantities and warns above €50", async ({ page }) => {
    await page.goto("/en/corporate-gifts");
    const calculator = page.locator("#calculator");
    await calculator.getByLabel("Number of pieces").fill("5");
    await expect(calculator.getByText("The minimum for this set is 20 pieces.")).toBeVisible();
    await expect(page.getByTestId("gift-total")).toHaveCount(0);

    await calculator.getByLabel("Gift set").selectOption("premium");
    await expect(page.getByTestId("gift-total")).toHaveText("€470.00");
    await calculator.getByLabel(/Shipping to individual addresses/).check();
    await expect(page.getByTestId("gift-unit")).toHaveText("€51.95");
    await expect(calculator.getByText(/more than €50 per person/)).toBeVisible();
  });

  test("form takes over the calculator and sends the request", async ({ page }) => {
    let body = "";
    await page.route("**/api/quote", (route) => {
      body = route.request().postDataBuffer()?.toString("utf8") ?? "";
      return route.fulfill({ contentType: "application/json", body: '{"ok":true}' });
    });
    await page.goto("/en/corporate-gifts");
    await page.locator("#calculator").getByLabel("Gift set").selectOption("grounded");
    await page.locator("#calculator").getByLabel("Number of pieces").fill("120");
    await page.locator("#calculator").getByLabel(/Recipient's name/).check();

    const form = await fillForm(page);
    await expect(form.getByLabel("Gift type")).toHaveValue("grounded");
    await expect(form.getByLabel("Quantity")).toHaveValue("120");
    await form.getByLabel(/Your logo/).setInputFiles({
      name: "logo.svg",
      mimeType: "image/svg+xml",
      buffer: Buffer.from("<svg></svg>"),
    });
    await form.getByRole("button", { name: "Send request" }).click();
    await expect(page.getByText(/We have received your request/)).toBeVisible();
    expect(body).toContain("grounded");
    expect(body).toContain("name-card");
    expect(body).toContain('filename="logo.svg"');
  });

  test("wholesale button preselects wholesale", async ({ page }) => {
    await page.goto("/en/corporate-gifts");
    await page.getByRole("link", { name: "Ask about wholesale" }).click();
    await expect(page.getByLabel("Gift type")).toHaveValue("wholesale");
  });

  test("shows an email fallback when sending fails and rejects wrong files", async ({ page }) => {
    await page.route("**/api/quote", (route) =>
      route.fulfill({ status: 502, contentType: "application/json", body: '{"error":"email_failed"}' }),
    );
    await page.goto("/en/corporate-gifts");
    const form = await fillForm(page);
    const logo = form.getByLabel(/Your logo/);
    await logo.setInputFiles({ name: "logo.exe", mimeType: "application/octet-stream", buffer: Buffer.from("x") });
    await form.getByRole("button", { name: "Send request" }).click();
    await expect(form.getByRole("alert")).toContainText("PNG, SVG or PDF");
    await logo.setInputFiles([]);
    await form.getByRole("button", { name: "Send request" }).click();
    await expect(form.getByRole("alert").getByRole("link", { name: "adamasoaps@gmail.com" })).toBeVisible();
  });
});

test.describe("Quote API", () => {
  // Every request here is rejected before an email would be sent.
  const cases: [string, Record<string, unknown>, string][] = [
    ["a quantity below the minimum", { quantity: "19" }, "quantity"],
    ["a date in the past", { neededBy: "2020-01-01" }, "neededBy"],
    ["a file that is not what it claims", { logo: { name: "logo.png", mimeType: "image/png", buffer: Buffer.from("no") } }, "logo"],
    ["a filled-in honeypot", { website: "spam" }, "website"],
  ];
  cases.forEach(([title, change, field], i) => {
    test(`rejects ${title}`, async ({ request }, info) => {
      const res = await request.post("/api/quote", {
        multipart: { ...validRequest, ...change } as Record<string, string>,
        headers: { "x-forwarded-for": `203.0.113.${100 + i + (info.project.name === "chromium" ? 0 : 50)}` },
      });
      expect(res.status()).toBe(400);
      expect((await res.json()).fields).toContain(field);
    });
  });
});
