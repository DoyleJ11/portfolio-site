import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { chromium, expect } from "@playwright/test";
import { createServer } from "vite";

test("the live monitor opens Workbench on a cold dev server and in a reopened tab", async t => {
  // Isolate the dependency cache from any running local development session.
  const cacheDir = await mkdtemp(path.resolve("node_modules/.vite-entry-"));
  let server, browser;
  t.after(async () => {
    await browser?.close();
    await server?.close();
    await rm(cacheDir, { recursive: true, force: true });
  });
  server = await createServer({
    cacheDir,
    server: { host: "127.0.0.1", port: 0, open: false },
  });
  await server.listen();

  browser = await chromium.launch();
  const context = await browser.newContext({ reducedMotion: "no-preference" });
  for (const visit of ["first visit", "reopened tab"]) {
    const page = await context.newPage();
    const errors = [];
    let documents = 0;
    page.on("pageerror", error => errors.push(error.message));
    page.on("console", message => {
      if (message.type() === "error" && /invalid hook call|dispatcher/i.test(message.text())) {
        errors.push(message.text());
      }
    });
    page.on("request", request => {
      if (request.isNavigationRequest() && request.frame() === page.mainFrame()) documents++;
    });

    await page.goto(server.resolvedUrls.local[0]);
    await expect(page.locator(".monitor-poster[hidden]")).toBeAttached({ timeout: 30000 });
    await page.getByRole("link", { name: /Power on/ }).click();
    const pulse = page.locator('main a[href="/projects/pulse"]');
    await expect(pulse).toBeVisible();
    await pulse.click();
    await expect(page).toHaveTitle(/Pulse —/);

    assert.deepEqual(errors, [], visit);
    assert.equal(documents, 1, `${visit} should complete without a dev-server reload`);
    await page.close();
  }
});
