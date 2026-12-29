import { envConfig } from "./environment.js";

export const executionConfig = {
  isCi: envConfig.TARGET_ENV === "ci" || Boolean(process.env.CI),
  baseUrl: envConfig.BASE_URL,
  apiBaseUrl: envConfig.API_BASE_URL,
  headless: envConfig.HEADLESS,
  workers: envConfig.WORKERS,
  retries: envConfig.RETRIES,
  testDataSeed: envConfig.TEST_DATA_SEED,
  timeouts: {
    testMs: envConfig.TEST_TIMEOUT,
    expectMs: envConfig.EXPECT_TIMEOUT,
    navigationMs: envConfig.NAVIGATION_TIMEOUT,
    actionMs: envConfig.ACTION_TIMEOUT,
    apiMs: 15_000,
  },
} as const;
