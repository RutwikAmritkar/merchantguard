# MerchantGuard — Project Demonstration Guide

## 1. 60-Second Recruiter Explanation

> "MerchantGuard is my second flagship SDET portfolio project, built with **Playwright and TypeScript** against the **ParaBank** banking demo application. While my first project, ShopFlow, demonstrates Java, Selenium, Cucumber, and REST Assured, MerchantGuard showcases modern Playwright-native engineering: `test.extend` dependency injection, `APIRequestContext` with **Zod** runtime contract validation, hybrid UI+API tests, integer-cents financial reconciliation, network interception and fault simulation, `@axe-core/playwright` accessibility scans, GitHub Actions sharding, and a custom `ReliabilityReporter` that classifies failures, fingerprints recurring bugs, and computes a Release Confidence Gate."

---

## 2. Five-Minute Technical Walkthrough

1. **Configuration & Projects (`playwright.config.ts`, `automation/config/environment.ts`):**
   - Show Zod-validated env config, URL normalization, and separation of `chromium`, `firefox`, `webkit`, `api`, `hybrid`, `advanced-network`, `visual`, `accessibility`, `responsive`, and `framework`.
2. **Fixtures & Page Objects (`automation/fixtures/test.fixture.ts`, `automation/pages/`):**
   - Show how fixtures compose synthetic customer registration, Page Objects, and `ResourceRegistry` cleanup.
3. **API + Financial Correctness (`automation/api/clients/parabank.clients.ts`, `automation/utils/financial.ts`):**
   - Show typed `APIRequestContext` calls validated by Zod schemas and exact integer-cents balance conservation.
4. **Demo Command (safe, fast, zero public-demo noise):**
   ```powershell
   npm.cmd run quality:check
   npm.cmd run test:framework
   npm.cmd run report:reliability
   ```

---

## 3. Fifteen-Minute Deep Technical Walkthrough

1. **Isolation & Ownership:** Explain why `john/demo` was eliminated in favor of per-run synthetic customers (`api-setup` + `TestDataFactory` + `AuthStateManager` `storageState`).
2. **Hybrid 3-Way Reconciliation:** Walk through `automation/tests/hybrid/transfers/transfers-hybrid.spec.ts` (API setup → UI transfer → API verification + integer-cents conservation).
3. **Resilience & Network Interception:** Walk through `automation/tests/advanced/resilience/fault-simulation.spec.ts` (`RES-005`: aborting a transfer mutation and proving backend balance preservation).
4. **Reliability & Failure Intelligence:** Walk through `ReliabilityReporter` → `classifyFailure()` (9-category precedence) → `generateFailureFingerprint()` → `mergeShardExecutions()` → `evaluateReleaseConfidence()` → XSS-safe HTML dashboard (`artifacts/dashboard/index.html`).
5. **Controlled Diagnostic Lab (offline demo):**
   ```powershell
   npm.cmd run test:diagnostics
   ```
   Show `LAB-001` (retry-recovered transient outage) and `LAB-002` (deterministic `FINANCIAL_ASSERTION` failure) without polluting production history (`MG_SKIP_HISTORY=true`).
