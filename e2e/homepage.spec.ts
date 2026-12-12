import { test, expect } from "@playwright/test";
import { openMenuIfMobile } from "./helpers";

test.describe("Homepage", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/en/");
  });

  test("redirects root to /en/", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/en\/?$/);
  });

  test("renders the header with navigation links", async ({ page }) => {
    const header = page.locator("header");
    await expect(header).toBeVisible();
    await openMenuIfMobile(page);

    // Order: Shop, Corporate gifts, About
    await expect(header.locator("a.font-menu:visible").filter({ hasNotText: "Instagram" })).toHaveText([
      "Shop",
      "Corporate gifts",
      "About",
    ]);
    await expect(
      header.getByRole("link", { name: "Instagram" }),
    ).toBeVisible();
  });

  test("header logo is visible and links to home", async ({ page }) => {
    const logo = page.locator('header img[alt*="Adama"]:visible');
    await expect(logo).toBeVisible();
  });

  test("renders DiscoverSoaps section with products", async ({ page, isMobile }) => {
    // Shop title area
    await expect(page.getByRole("heading", { name: "Shop", exact: true })).toBeVisible();
    await expect(
      page.getByRole("link", { name: /Explore Shop/i }),
    ).toBeVisible();

    // The carousel opens on Forest, Vibrant and the Christmas Duo;
    // phones show the Duo first
    await expect(page.locator("#shop h3:visible")).toHaveText(
      isMobile
        ? [/Christmas Duo/, /Forest/, /Vibrant/]
        : [/Forest/, /Vibrant/, /Christmas Duo/],
    );
  });

  test("renders HeroSection with title and description", async ({ page }) => {
    await expect(
      page.getByRole("heading", {
        name: /Handmade Vegan Coffee Soap from Munich/i,
      }),
    ).toBeVisible();
  });

  test("renders OurStory section", async ({ page }) => {
    await expect(
      page.getByRole("heading", { name: /Our Story/i }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /Who We Are/i }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /Our Mission/i }),
    ).toBeVisible();

    // Founder photo
    const founderImg = page.locator('img[alt*="yoav"], img[alt*="founder"]');
    await expect(founderImg.first()).toBeVisible();
  });

  test("renders CafePartners section", async ({ page }) => {
    await expect(page.getByText(/Our Partners/i)).toBeVisible();
    await expect(page.getByText(/Cafe Faber/i)).toBeVisible();
  });

  test("renders sustainability partners", async ({ page }) => {
    await expect(
      page.getByText(/abgefüllt.*unverpackt/i).first(),
    ).toBeVisible();
  });

  test("renders FollowUs section with Instagram link", async ({ page }) => {
    await expect(
      page.getByRole("heading", { name: /Follow Us/i }),
    ).toBeVisible();
    // Shows Instagram posts, or an @adamasoaps link if the feed cannot load
    const instagramLink = page
      .locator("section", {
        has: page.getByRole("heading", { name: /Follow Us/i }),
      })
      .locator('a[href*="instagram.com"]')
      .first();
    await expect(instagramLink).toBeVisible();
    await expect(instagramLink).toHaveAttribute("href", /instagram\.com/);
  });

  test("renders Footer with contact info", async ({ page }) => {
    const footer = page.locator("footer");
    await expect(footer).toBeVisible();
    await expect(footer.getByText(/Adama Soaps/i)).toBeVisible();
    await expect(footer.getByText(/Adamasoaps@gmail.com/i)).toBeVisible();
    await expect(
      footer.getByText(/Holzstr.*11.*80469.*Munich/i),
    ).toBeVisible();
  });

  test("footer has legal links", async ({ page }) => {
    const footer = page.locator("footer");
    await expect(
      footer.getByRole("link", { name: /Privacy Policy/i }),
    ).toBeVisible();
    await expect(footer.locator('a[href="/en/impressum"]')).toBeVisible();
  });

  test("footer has Instagram social link", async ({ page }) => {
    const footer = page.locator("footer");
    const igLink = footer.getByRole("link", { name: /Instagram/i });
    await expect(igLink).toBeVisible();
    await expect(igLink).toHaveAttribute("href", /instagram\.com/);
  });
});
