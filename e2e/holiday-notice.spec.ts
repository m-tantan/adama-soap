import { test, expect } from "@playwright/test";

// Fresh visitor: nothing saved, so the pop-up is not pre-closed.
test.use({ storageState: { cookies: [], origins: [] } });

test.describe("Holiday shipping pop-up", () => {
  test("shows in English once, until closed", async ({ page }) => {
    await page.clock.setFixedTime(new Date("2026-12-22T10:00:00+01:00"));
    await page.goto("/en/");
    const dialog = page.getByRole("dialog", { name: "We're taking a holiday break" });
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText("2 January");
    await dialog.getByRole("button", { name: "Got it" }).click();
    await expect(dialog).toHaveCount(0);

    await page.reload();
    await expect(page.locator("footer")).toBeVisible();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test("shows in German and closes with Escape", async ({ page }) => {
    await page.clock.setFixedTime(new Date("2026-12-16T10:00:00+01:00"));
    await page.goto("/de/");
    const dialog = page.getByRole("dialog", { name: "Wir machen Weihnachtspause" });
    await expect(dialog).toContainText("2. Januar");
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
  });

  test("is gone once shipping restarts on 2 January", async ({ page }) => {
    await page.clock.setFixedTime(new Date("2027-01-02T08:00:00+01:00"));
    await page.goto("/en/");
    // The cookie banner appears once the page is interactive, i.e. the pop-up had its chance.
    await expect(page.getByRole("button", { name: "Accept" })).toBeVisible();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });
});
