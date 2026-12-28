import { defineConfig, devices } from "@playwright/test";
import { executionConfig } from "./automation/config/execution-config.js";

export default defineConfig({
  testDir: "./automation/tests",
  outputDir: "./test-results",
  timeout: executionConfig.timeouts.testMs,
  expect: {
    timeout: executionConfig.timeouts.expectMs,
  },
  fullyParallel: true,
  forbidOnly: executionConfig.isCi,
  retries: executionConfig.retries,
  workers: executionConfig.workers,

  reporter:
    process.env.PW_BLOB === "true"
      ? [
          ["list"],
          ["blob", { outputDir: "blob-report" }],
          ["./automation/reporting/reporters/reliability.reporter.ts"],
        ]
      : [
          ["list"],
          ["html", { outputFolder: "playwright-report", open: "never" }],
          ["allure-playwright", { resultsDir: "allure-results" }],
          ["./automation/reporting/reporters/reliability.reporter.ts"],
        ],

  use: {
    baseURL: executionConfig.baseUrl,
    headless: executionConfig.headless,
    actionTimeout: executionConfig.timeouts.actionMs,
    navigationTimeout: executionConfig.timeouts.navigationMs,
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
    video: "retain-on-failure",
  },

  projects: [
    {
      name: "api-setup",
      testMatch: /setup\/api\.setup\.ts/,
    },
    {
      name: "chromium",
      testMatch: /ui\/.*\.spec\.ts/,
      use: {
        ...devices["Desktop Chrome"],
      },
    },
    {
      name: "hybrid",
      testMatch: /hybrid\/.*\.spec\.ts/,
      use: {
        ...devices["Desktop Chrome"],
      },
    },
    {
      name: "advanced-network",
      testMatch: /advanced\/(network|mocking|resilience|har)\/.*\.spec\.ts/,
      use: {
        ...devices["Desktop Chrome"],
      },
    },
    {
      name: "visual",
      testMatch: /advanced\/visual\/.*\.spec\.ts/,
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1280, height: 720 },
        deviceScaleFactor: 1,
        reducedMotion: "reduce",
      },
    },
    {
      name: "accessibility",
      testMatch: /advanced\/accessibility\/.*\.spec\.ts/,
      use: {
        ...devices["Desktop Chrome"],
      },
    },
    {
      name: "responsive",
      testMatch: /advanced\/responsive\/.*\.spec\.ts/,
      use: {
        ...devices["Desktop Chrome"],
      },
    },
    {
      name: "firefox",
      testMatch: /ui\/.*\.spec\.ts/,
      use: {
        ...devices["Desktop Firefox"],
      },
    },
    {
      name: "webkit",
      testMatch: /ui\/.*\.spec\.ts/,
      use: {
        ...devices["Desktop Safari"],
      },
    },
    {
      name: "api",
      testMatch: /api\/.*\.spec\.ts/,
      dependencies: ["api-setup"],
      use: {
        baseURL: executionConfig.apiBaseUrl,
      },
    },
    {
      name: "framework",
      testMatch: /framework\/.*\.spec\.ts/,
    },
    ...(process.env.PW_DIAGNOSTIC_LAB === "true"
      ? [
          {
            name: "diagnostics",
            testMatch: /controlled\/.*\.spec\.ts/,
            retries: 1,
          },
        ]
      : []),
  ],
});
