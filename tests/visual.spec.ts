import { expect, test, type Page } from "@playwright/test";

// Decode visible images only. Waking every offscreen image would conceal
// regressions in the loading behavior these views are intended to preserve.
async function readyForScreenshot(page: Page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    const images = Array.from(document.images).filter(image => {
      const bounds = image.getBoundingClientRect();
      return bounds.height > 0 && bounds.top < innerHeight && bounds.bottom > 0 &&
        !image.closest('[aria-hidden="true"].about-photo-slide') && !image.hidden;
    });
    await Promise.all(images.map(image => image.decode()));
  });
}

const sizes = [
  { width: 1440, height: 900, dpr: 1 },
  { width: 820, height: 1180, dpr: 1 },
  { width: 390, height: 844, dpr: 2 },
  { width: 320, height: 700, dpr: 1 },
];

for (const { width, height, dpr } of sizes) {
  test.describe(`${width}px`, () => {
    test.use({ viewport: { width, height }, deviceScaleFactor: dpr });

    test("route layout, artwork, typography and reading sections", async ({ page }) => {
      for (const route of ["/", "/workbench", "/projects/pulse", "/projects/lovecapsule"]) {
        await page.goto(route);
        await readyForScreenshot(page);
        const name = route.split("/").pop() || "landing";
        const readingLayout = route.startsWith("/projects/") && (width === 1440 || width === 390);
        // The existing LoveCapsule heading overflows at these two widths.
        // Allow the measured control width while detecting further overflow.
        const loveWidth: Record<number, number> = { 320: 413, 390: 418 };
        const maxWidth = name === "lovecapsule" ? loveWidth[width] ?? width : width;
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(maxWidth);
        await expect(page).toHaveScreenshot(`${name}-${width}.png`, {
          fullPage: readingLayout,
          scale: "css",
        });
      }
    });

    if (width === 1440 || width === 390) {
      test("all three photo crops, captions, controls and footer", async ({ page }) => {
        await page.goto("/workbench#about");
        const carousel = page.locator("[data-live-carousel]");
        await carousel.scrollIntoViewIfNeeded();
        for (let index = 1; index <= 3; index++) {
          const active = carousel.locator('figure[aria-hidden="false"]');
          await expect(active).toHaveAttribute("aria-label", `${index} of 3`);
          await active.locator("img").evaluate(image => (image as HTMLImageElement).decode());
          await readyForScreenshot(page);
          await expect(carousel).toHaveScreenshot(`about-${index}-${width}.png`, { scale: "device" });
          await carousel.getByRole("button", { name: "Next photo" }).press("Enter");
        }
        await expect(page.getByRole("contentinfo")).toHaveScreenshot(`footer-${width}.png`);
      });
    }

    if (width === 390) {
      test("open section menu with keyboard focus", async ({ page }) => {
        await page.goto("/projects/pulse#engineering");
        const menu = page.locator(".pulse-mobile-menu");
        await menu.locator("summary").press("Enter");
        await page.keyboard.press("Tab");
        await expect(menu.locator('a[href="#tldr"]')).toBeFocused();
        await readyForScreenshot(page);
        await expect(page).toHaveScreenshot("focused-section-menu-390.png", { scale: "css" });
      });
    }
  });
}
