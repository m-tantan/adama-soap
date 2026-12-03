import type { Page } from "@playwright/test";

// On phones the links and language picker are hidden behind the ☰ button.
export async function openMenuIfMobile(page: Page) {
  const menuButton = page.locator("header").getByRole("button", { name: "☰" });
  if (await menuButton.isVisible()) {
    await menuButton.click();
  }
}

// Chooses a language with whichever picker is on screen (desktop or mobile).
export async function switchLanguage(page: Page, locale: "en" | "de") {
  await openMenuIfMobile(page);
  await page.locator("header select:visible").first().selectOption(locale);
}
