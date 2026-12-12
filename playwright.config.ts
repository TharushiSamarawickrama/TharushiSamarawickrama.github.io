import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests/browser",
  use: {
    reducedMotion: "reduce",
    launchOptions: {
      executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
    },
  },
  projects: [
    {
      name: "portfolio",
      testMatch: "portfolio.spec.ts",
      use: { baseURL: "http://127.0.0.1:5173" },
    },
    {
      name: "configured-contact",
      testMatch: "contact.spec.ts",
      use: { baseURL: "http://127.0.0.1:5174" },
    },
  ],
  webServer: [
    {
      command: "npm run dev -- --port 5173 --strictPort",
      url: "http://127.0.0.1:5173",
      reuseExistingServer: !process.env.CI,
    },
    {
      command: "npm run dev -- --port 5174 --strictPort",
      url: "http://127.0.0.1:5174",
      reuseExistingServer: !process.env.CI,
      env: {
        VITE_CONTACT_API_URL: "http://127.0.0.1:8787/api/contact",
        VITE_TURNSTILE_SITE_KEY: "test-key",
      },
    },
  ],
  reporter: "list",
});
