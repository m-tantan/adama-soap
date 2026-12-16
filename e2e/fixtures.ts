import { test as base } from "@playwright/test";

export { expect } from "@playwright/test";
export type { Page } from "@playwright/test";

// Every test starts with the holiday pop-up already closed for the visit, so it
// does not cover the page. e2e/holiday-notice.spec.ts tests the pop-up itself.
export const test = base.extend({
  page: async ({ page }, provide) => {
    await page.addInitScript(() => sessionStorage.setItem("adama-holiday-notice-2026", "closed"));
    await provide(page);
  },
});
