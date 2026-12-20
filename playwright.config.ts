import { defineConfig } from "@playwright/test";

/**
 * End-to-end tests (NFR testing). Start the production server first
 * (`npm run build && npm run start`), then `npm run test:e2e`.
 */
export default defineConfig({
  testDir: "./tests",
  testMatch: "e2e.spec.ts",
  timeout: 60_000,
  use: {
    baseURL: process.env.E2E_BASE_URL ?? "http://localhost:3000",
  },
});
