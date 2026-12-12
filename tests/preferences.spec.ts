import { expect, test } from "@playwright/test";

for (const effect of ["off", "crt-wave", "dithered-grain", "crt-grain"]) {
  test(`returning visitor keeps the ${effect} treatment on reload`, async ({ page }) => {
    await page.addInitScript(value => localStorage.setItem("portfolio-retro-effect", value), effect);
    await page.goto("/projects/pulse");
    await page.reload();
    const overlays = page.locator("[data-retro-overlay]");
    if (effect === "off") {
      await expect(overlays).toHaveCount(0);
    } else {
      await expect(overlays).toHaveAttribute("data-retro-overlay", effect);
      await expect(overlays).toBeVisible();
    }
  });
}

for (const [style, duration] of [["luma-dissolve", "1450ms"], ["pixel-bleed", "1040ms"]]) {
  test(`saved motion override plays the ${style} transition`, async ({ page }) => {
    await page.addInitScript(value => {
      localStorage.setItem("portfolio-motion", "allow");
      localStorage.setItem("portfolio-transition", value);
    }, style);
    await page.goto("/projects/pulse");
    const next = page.getByRole("link", { name: /Next: LoveCapsule/ });
    await next.click();
    await expect(page).toHaveURL(/\/projects\/lovecapsule$/);
    await expect(page.locator(".project-smear")).toHaveAttribute("data-renderer", "svg");
    await expect(page.locator("#project-smear animate").first()).toHaveAttribute("dur", duration);
    await expect(page.locator(".project-smear")).toBeHidden();
  });
}

test("a saved reduce override skips the live monitor and transition", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => localStorage.setItem("portfolio-motion", "reduce"));
  const sceneRequests: string[] = [];
  page.on("request", request => {
    if (/raster-15(?:-off)?\.glb|\/monitor-scene-[^/]+\.js/.test(request.url())) sceneRequests.push(request.url());
  });
  await page.goto("/");
  await expect(page.locator(".monitor-poster")).toBeVisible();
  await page.getByRole("link", { name: /Power on/ }).click();
  await expect(page.locator("[data-live-carousel]")).toHaveAttribute("data-reduced-motion", "true");
  await page.locator('main a[href="/projects/lovecapsule"]').click();
  await expect(page).toHaveURL(/\/projects\/lovecapsule$/);
  await expect(page.locator(".project-smear")).toBeHidden();
  expect(sceneRequests).toEqual([]);
});

test("changing device motion updates a visitor without a valid override", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("portfolio-motion", "obsolete"));
  await page.goto("/workbench#about");
  const photos = page.locator("[data-live-carousel]");
  await expect(photos).toHaveAttribute("data-reduced-motion", "true");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(photos).toHaveAttribute("data-reduced-motion", "false");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(photos).toHaveAttribute("data-reduced-motion", "true");
});

test("the monitor remains an entrance if the scene module fails", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.route("**/monitor-scene-*.js", route => route.abort());
  const failed = page.waitForEvent("requestfailed", request => request.url().includes("/monitor-scene-"));
  await page.goto("/");
  await failed;
  await page.getByRole("link", { name: /Power on/ }).click();
  await expect(page).toHaveURL(/\/workbench$/);
  await expect(page.locator(".crt-power-on")).toHaveCount(0);
});

test("returning visitors receive motion and artwork updates from another tab", async ({ page, context }) => {
  await page.goto("/projects/pulse");
  const other = await context.newPage();
  await other.goto("/workbench");
  await other.evaluate(() => {
    localStorage.setItem("portfolio-retro-effect", "dithered-grain");
    localStorage.setItem("portfolio-motion", "allow");
  });
  await expect(page.locator("[data-retro-overlay]")).toHaveAttribute("data-retro-overlay", "dithered-grain");
  await page.getByRole("link", { name: /Next: LoveCapsule/ }).click();
  await expect(page.locator(".project-smear")).toBeVisible();
});

test("unavailable storage uses the device preference and default artwork", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", { get() { throw new DOMException("Blocked", "SecurityError"); } });
  });
  await page.goto("/workbench");
  await expect(page.locator("[data-live-carousel]")).toHaveAttribute("data-reduced-motion", "true");
  await expect(page.locator("[data-retro-overlay]")).toHaveCount(0);
  await page.locator('main a[href="/projects/pulse"]').click();
  await expect(page).toHaveURL(/\/projects\/pulse$/);
  await expect(page.locator(".project-smear")).toBeHidden();
});
