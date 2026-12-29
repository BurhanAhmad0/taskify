// =============================
// Playwright Config
// =============================
import { defineConfig, devices } from "@playwright/test";

const webPort = process.env.E2E_WEB_PORT ?? "5174";

export default defineConfig({
  testDir: "./e2e",
  testMatch: "**/*.e2e.js",
  globalSetup: "./e2e/global-setup.js",
  fullyParallel: false,
  workers: 1,
  reporter: "list",
  outputDir: "./test-results",
  use: {
    ...devices["Desktop Chrome"],
    baseURL: `http://127.0.0.1:${webPort}`,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
});
