import { expect, test } from "@playwright/test";

const routes = [
  ["/", "Jackson Doyle"],
  ["/workbench", "Workbench | Jackson Doyle"],
  ["/projects/pulse", "Pulse — A real-time music bracket | Jackson Doyle"],
  ["/projects/lovecapsule", "LoveCapsule — A diary for a later date | Jackson Doyle"],
] as const;

test("direct visits and refresh render every public route", async ({ page, request }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  for (const [url, title] of routes) {
    expect((await page.goto(url))?.status()).toBe(200);
    await expect(page).toHaveTitle(title);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect((await page.reload())?.status()).toBe(200);
    await expect(page).toHaveTitle(title);
    await expect(page.getByRole("button", { name: "Testing" })).toHaveCount(0);
  }
  expect((await request.get("/projects/unknown")).status()).toBe(404);
  expect(errors).toEqual([]);
});

test("keyboard entry, project links, browser history and contact links", async ({ page, browserName }) => {
  await page.goto("/");
  const entrance = page.getByRole("link", { name: /Power on/ });
  // WebKit's platform link-tabbing preference varies. Exercise Enter there,
  // and verify sequential Tab focus in the other two engines.
  if (browserName === "webkit") await entrance.focus();
  else await page.keyboard.press("Tab");
  await expect(entrance).toBeFocused();
  await entrance.press("Enter");
  await expect(page).toHaveURL(/\/workbench$/);
  await page.locator('main a[href="/projects/pulse"]').click();
  await expect(page).toHaveURL(/\/projects\/pulse$/);
  await page.getByRole("link", { name: /Next: LoveCapsule/ }).click();
  await expect(page).toHaveURL(/\/projects\/lovecapsule$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/projects\/pulse$/);
  await page.goForward();
  await expect(page).toHaveURL(/\/projects\/lovecapsule$/);
  await page.getByRole("link", { name: "About me" }).click();
  await expect(page).toHaveURL(/\/workbench#about$/);
  const footer = page.getByRole("contentinfo");
  await expect(footer.getByRole("link", { name: /View my résumé/ })).toHaveAttribute("target", "_blank");
  await expect(footer.getByRole("link", { name: /GitHub/ })).toHaveAttribute("href", "https://github.com/DoyleJ11");
  await expect(footer.getByRole("link", { name: /LinkedIn/ })).toHaveAttribute("href", /linkedin\.com\/in\//);
  await expect(footer.getByRole("link", { name: /@/ })).toHaveAttribute("href", /^mailto:/);
  const downloading = page.waitForEvent("download");
  await page.getByRole("link", { name: /Download résumé/ }).click();
  expect((await downloading).suggestedFilename()).toBe("Doyle_Resume.pdf");
  await footer.getByRole("link", { name: /Back to top/ }).click();
  await expect(page).toHaveURL(/#page-top$/);
});

for (const project of ["pulse", "lovecapsule"]) {
  test(`${project} phone section menu supports keyboard selection and shareable anchors`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const ids = ["problem", "solution", "engineering", "results", "learnings", "tldr"];
    // Measure navigation after the direct route's styles and artwork load.
    await page.goto(`/projects/${project}`, { waitUntil: "networkidle" });
    const menu = page.locator(".pulse-mobile-menu");
    const toggle = menu.locator("summary");
    await page.evaluate(() => document.fonts.ready);
    for (const id of ids) {
      await toggle.focus();
      await toggle.press("Enter");
      const link = menu.locator(`a[href="#${id}"]`);
      await expect(link).toBeVisible();
      await link.focus();
      await link.press("Enter");
      await expect(page).toHaveURL(new RegExp("#" + id + "$"));
      await expect(menu).not.toHaveAttribute("open", "");
      await expect(link).toHaveAttribute("aria-current", "location");
    }
    // Open a shared URL as a new document. An in-place hash change followed
    // immediately by reload races the browser's saved scroll position.
    const shared = await page.context().newPage();
    await shared.setViewportSize({ width: 390, height: 844 });
    await shared.goto(`/projects/${project}#engineering`, { waitUntil: "networkidle" });
    await expect(shared.locator("#engineering")).toBeInViewport();
    await expect(shared.locator(".pulse-mobile-menu summary")).toContainText("Engineering");
    await shared.reload({ waitUntil: "networkidle" });
    await expect(shared.locator("#engineering")).toBeInViewport();
  });
}

test("slow photo paging keeps the current slide visible and honors the latest click", async ({ page }) => {
  let release!: () => void;
  const delayed = new Promise<void>(resolve => { release = resolve; });
  await page.route(/\/images\/about\/about-2[^/]*\.jpg$/i, async route => {
    await delayed;
    await route.continue();
  });
  try {
    await page.goto("/workbench#about", { waitUntil: "domcontentloaded" });
    const carousel = page.locator("[data-live-carousel]");
    const slide = carousel.locator('figure[aria-hidden="false"]');
    const next = carousel.getByRole("button", { name: "Next photo" });
    await slide.locator("img").evaluate(image => (image as HTMLImageElement).decode());
    await next.click();
    await expect(slide).toHaveAttribute("aria-label", "1 of 3");
    await next.click();
    await expect(slide).toHaveAttribute("aria-label", "3 of 3");
    release();
    await carousel.locator("figure img").nth(1).evaluate(image => (image as HTMLImageElement).decode());
    await expect(slide).toHaveAttribute("aria-label", "3 of 3");
  } finally {
    release();
  }
});

test("photo paging wraps, pauses and allows explicit play with reduced motion", async ({ page }) => {
  await page.goto("/workbench#about");
  const carousel = page.getByRole("group", { name: "Life outside of code" });
  const slide = carousel.locator('figure[aria-hidden="false"]');
  await expect(slide).toContainText("A little life outside of code.");
  await carousel.getByRole("button", { name: "Previous photo" }).click();
  await expect(slide).toContainText("Enjoying the beautiful PNW!");
  await carousel.getByRole("button", { name: "Next photo" }).press("Enter");
  await expect(slide).toContainText("A little life outside of code.");
  await carousel.getByRole("button", { name: "Start photo rotation" }).press("Enter");
  await expect(carousel.getByRole("button", { name: "Pause photo rotation" })).toBeVisible();
  await carousel.getByRole("button", { name: "Next photo" }).click();
  await expect(slide).toContainText("Hiking Mt. Rainier!");
  await expect(carousel.getByRole("button", { name: "Start photo rotation" })).toBeVisible();
});
