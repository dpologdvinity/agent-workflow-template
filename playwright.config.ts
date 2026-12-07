// Playwright configuration. Two projects share one web server:
//   e2e         - behavior tests (tests/e2e/*.spec.ts)
//   screenshots - visual captures (tests/e2e/shots/*.shot.ts) written to
//                 screenshots/, which CI uploads and archives.
// The server is the production build served by `vite preview`, so e2e tests
// exercise exactly what ships. Set PORT to avoid clashes with other agents.
import { defineConfig, devices } from "@playwright/test";

const port = process.env.PORT ?? "4173";

export default defineConfig({
  testDir: "tests/e2e",
  outputDir: "test-results",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI
    ? [["list"], ["html", { open: "never" }], ["junit", { outputFile: "test-results/junit.xml" }]]
    : "list",
  use: { baseURL: `http://localhost:${port}`, trace: "retain-on-failure" },
  projects: [
    {
      name: "e2e",
      testMatch: /.*\.spec\.ts/,
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "screenshots",
      testMatch: /.*\.shot\.ts/,
      use: { ...devices["Desktop Chrome"], viewport: { width: 1024, height: 700 } },
    },
  ],
  webServer: {
    command: `npm run build && npm run preview -- --port ${port}`,
    url: `http://localhost:${port}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
