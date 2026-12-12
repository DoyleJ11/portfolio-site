import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:4174";

export default defineConfig({
  testDir: "./tests",
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: 0,
  updateSnapshots: "none",
  reporter: "list",
  expect: {
    toHaveScreenshot: { maxDiffPixelRatio: 0.001, threshold: 0.1 },
  },
  use: {
    baseURL,
    viewport: { width: 1440, height: 900 },
    colorScheme: "light",
    reducedMotion: "reduce",
    locale: "en-US",
    trace: "retain-on-failure",
  },
  projects: [
    ...(["chromium", "firefox", "webkit"] as const).map(browserName => ({
      name: browserName,
      testIgnore: /visual\.spec\.ts/,
      use: { browserName },
    })),
    {
      name: "visual",
      testMatch: /visual\.spec\.ts/,
      use: { browserName: "chromium" },
    },
  ],
  snapshotPathTemplate: "{testDir}/screenshots/{platform}/{arg}{ext}",
  webServer: {
    // The same suite can serve a separately built control checkout.
    cwd: process.env.PORTFOLIO_TEST_CHECKOUT,
    command: "node node_modules/sirv-cli/bin.js build/client --host 127.0.0.1 --port 4174",
    url: baseURL,
    reuseExistingServer: false,
  },
});
