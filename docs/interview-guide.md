# MerchantGuard — SDET Interview Preparation Guide

1. **How does MerchantGuard's Playwright architecture differ from your Selenium (ShopFlow) framework?**  
   ShopFlow used Java, Selenium WebDriver, `ThreadLocal` `DriverFactory`, TestNG, and Cucumber BDD. MerchantGuard (`playwright.config.ts`, `automation/fixtures/test.fixture.ts`) uses native Playwright Test with `test.extend`, built-in `BrowserContext` isolation, auto-waiting locators, web-first assertions, and `APIRequestContext`—eliminating `DriverFactory` and `ThreadLocal`.
2. **Explain Browser vs. BrowserContext vs. Page in Playwright.**  
   `Browser` is the browser process; `BrowserContext` is an isolated incognito-like session (separate cookies, storage, cache); `Page` is a tab inside that context. In `test.fixture.ts`, `operatorPage` and `viewerPage` each create independent `BrowserContext`s via `browser.newContext({ storageState })`.
3. **Why did you use `test.extend` instead of a `BasePage` or `Hooks` class?**  
   `test.extend` provides lazy, dependency-ordered, strongly typed fixtures (`loginPage`, `operatorApi`, `resourceRegistry`) with guaranteed `try/finally` teardown per test.
4. **How do you handle authentication reuse without leaking state?**  
   `automation/tests/setup/auth.setup.ts` authenticates each role via `POST /api/v1/auth/login` and saves `storageState` to gitignored `playwright/.auth/*.json`. Dedicated login tests use a clean context without preloaded state.
5. **How do you ensure API-only tests don't launch a browser?**  
   In `playwright.config.ts`, the `api` project matches `api/.*\.spec\.ts` and only uses Playwright's `request` (`APIRequestContext`) fixture—no `page` or `browser` fixture is requested.
6. **Why validate API responses with Zod in `automation/api/schemas/index.ts`?**  
   TypeScript types are erased at compile time. `assertValidSchema()` validates runtime JSON payloads against Zod schemas so contract drift fails immediately with field-level diagnostics.
7. **How does `ResourceRegistry` (`automation/lifecycle/resource-registry.ts`) work?**  
   It tracks test-owned resources, executes eligible cleanups in `cleanupOrder` during fixture `try/finally` teardown, and attaches `resource-cleanup-report.json` without masking the original test failure.
8. **How do you avoid floating-point errors in financial assertions?**  
   `automation/utils/financial.ts` uses integer minor units (`expectedPercentageFeeMinor`, `expectedNetSettlementMinor`) with exact integer half-up rounding (`Math.floor((gross * 290 + 5000) / 10000)`), matching the synthetic domain rules independently.
9. **What locator order do you follow?**  
   `getByRole` -> `getByLabel` -> `getByPlaceholder` -> `getByText` -> `getByTestId` (e.g., `user-role-badge`, `kpi-successful-volume`). Scoped table locators live in `DataTableComponent`.
10. **Why forbid `waitForTimeout` and `force: true` in ESLint?**  
    `eslint.config.mjs` enables `playwright/no-wait-for-timeout` and `playwright/no-force-option` so tests rely on Playwright's actionability checks and web-first assertions (`toBeVisible`, `toHaveURL`).
11. **How do you protect sensitive data in logs and traces?**  
    `maskSensitiveData()` in `automation/utils/logger.ts` masks `password`, `cookie`, `authorization`, and `token` keys, and `playwright/.auth/` is gitignored.
12. **How is environment configuration validated?**  
    `parseAutomationEnvironment()` in `automation/config/environment.ts` validates URLs, worker counts, and restricts hosts to `localhost` / `127.0.0.1` so tests can never accidentally hit external/production systems.
