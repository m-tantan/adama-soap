import { test, expect } from "@playwright/test";

test.describe("PayPal Checkout", () => {
  test("Calm product page has the PayPal add-to-cart button", async ({ page }) => {
    await page.goto("/en/shop/calm");

    // The PayPal add-to-cart button should be on the Calm page
    const paypalButton = page.locator(
      'paypal-add-to-cart-button[data-id="SCTN97A48MV5L"]',
    );
    await expect(paypalButton).toHaveCount(1, { timeout: 15000 });
  });

  test("Sunny Sage product page is in stock and renders the PayPal button", async ({
    page,
  }) => {
    await page.goto("/en/shop/sunny-sage");

    // Sunny Sage is back in stock, so the add-to-cart button should render
    await expect(
      page.locator('paypal-add-to-cart-button[data-id="997RRPSCH8KG4"]'),
    ).toHaveCount(1, { timeout: 15000 });
    await expect(page.getByText(/Out of Stock/i)).toHaveCount(0);
  });

  test("PayPal button appears on German product page too", async ({
    page,
  }) => {
    await page.goto("/de/shop/calm");

    const paypalButton = page.locator(
      'paypal-add-to-cart-button[data-id="SCTN97A48MV5L"]',
    );
    await expect(paypalButton).toHaveCount(1, { timeout: 15000 });
  });
});
