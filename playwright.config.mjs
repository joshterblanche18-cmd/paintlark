import { defineConfig } from "@playwright/test";

// Phone and laptop, each with JavaScript on and off. The local server is the host's twin.
// BASE_URL=https://preview.paintlark.pages.dev npx playwright test  runs the browser tests on the live preview.
export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  reporter: [["list"]],
  use: { baseURL: process.env.BASE_URL || "http://localhost:4695" },
  webServer: { command: "node scripts/serve.mjs 4695", url: "http://localhost:4695/", reuseExistingServer: true },
  projects: [
    { name: "phone", use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
    { name: "laptop", use: { viewport: { width: 1440, height: 900 } } },
    { name: "phone-nojs", use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, javaScriptEnabled: false } },
    { name: "laptop-nojs", use: { viewport: { width: 1440, height: 900 }, javaScriptEnabled: false } }
  ]
});
