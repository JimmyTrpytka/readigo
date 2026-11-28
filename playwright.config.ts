import { defineConfig } from "@playwright/test";

/**
 * E2E testy proti produkčnímu buildu (vite preview) – včetně service workeru.
 * Prohlížeč: předinstalovaný Chromium. Viewporty: tablet (iPad na šířku) a telefon.
 */
export default defineConfig({
  testDir: "tests/e2e",
  timeout: 90_000,
  expect: { timeout: 8_000 },
  fullyParallel: true,
  reporter: [["list"]],
  use: { baseURL: "http://localhost:4173", trace: "off", screenshot: "only-on-failure" },
  webServer: {
    command: "npm run build && npx vite preview --port 4173 --strictPort",
    port: 4173,
    reuseExistingServer: true,
    timeout: 120_000,
  },
  projects: [
    { name: "tablet", use: { browserName: "chromium", viewport: { width: 1180, height: 820 }, hasTouch: true } },
    { name: "phone", use: { browserName: "chromium", viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } },
  ],
});
