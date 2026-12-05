import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end tests run against the real backend (PRD §9):
 *   backend: just migrate && just run   (API on :8080)
 *   frontend: pnpm dev                  (Vite on :5173, proxies /v1)
 * Set PW_CHANNEL=chrome to use an installed Chrome instead of Playwright's bundled browsers.
 */
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: process.env.PW_BASE_URL ?? "http://localhost:5173",
    trace: "retain-on-failure",
    channel: process.env.PW_CHANNEL,
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], channel: process.env.PW_CHANNEL } },
    { name: "mobile", use: { ...devices["Pixel 7"], channel: process.env.PW_CHANNEL } },
  ],
  webServer: process.env.PW_BASE_URL
    ? undefined
    : { command: "pnpm dev", url: "http://localhost:5173", reuseExistingServer: true },
});
