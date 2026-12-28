# MerchantGuard — Phase 2.2 Technical Audit

> **Branch:** `feat/parabank-automation-integration`  
> **Target AUT:** ParaBank by Parasoft (`https://parabank.parasoft.com/parabank/`)  
> **Overall Score:** **81 / 100** (Engineering Review Heuristic)  
> **Phase 3 Gate:** **CONDITIONAL GO**

---

## 1. Architecture & Migration Assessment
- **Direction:** The pivot to ParaBank eliminated the unrunnable local PostgreSQL blocker and allowed real end-to-end UI, API, and Hybrid verification against a live banking demo.
- **Playwright Architecture:** Uses native `test.extend<ParaBankFixtures>`, isolated `BrowserContext` per test, dedicated `api` `APIRequestContext` scoped to `API_BASE_URL`, `expect` web-first assertions, and zero Selenium `DriverFactory`/`BasePage` patterns.
- **TypeScript & Code Quality:** `tsconfig.automation.json` strict mode passes (`0` errors). `eslint-plugin-playwright` passes (`0` errors, `0` warnings). Zero `waitForTimeout`, `force: true`, `@ts-ignore`, or `: any` in `automation/`.
- **Key Gaps:**
  - `README.md` and `plan.md` still describe the abandoned custom fintech app (React/Express/PostgreSQL/Webhooks).
  - `package.json` still includes `"workspaces": ["packages/*", "apps/*"]` and obsolete `db:*` / `dev` / `build` scripts; `format:check` omits `automation/**/*.ts` and fails on 25 legacy files (plus 7 `automation/` files fail Prettier).
  - `automation/components/data-table.component.ts` is unused dead code; `AUTH_DIR` and `CUSTOMER_STORAGE_STATE_PATH` in `automation/config/constants.ts` are unused.
  - `.github/` CI workflow directory does not exist yet.

---

## 2. Technical Scorecard

| Category | Score | Max | Key Evidence & Weaknesses |
| :--- | :---: | :---: | :--- |
| ParaBank migration & configuration | 8 | 10 | `automation/` & `playwright.config.ts` migrated with URL normalization; `README.md`, `plan.md`, `package.json` still contain obsolete custom-app refs. |
| Playwright architecture | 13 | 15 | Native `test.extend`, context isolation, dedicated `api` context; `firefox`/`webkit` unexecuted, `CUSTOMER_STORAGE_STATE_PATH` unused. |
| TypeScript and code quality | 9 | 10 | Strict `tsc` & ESLint pass cleanly; 7 `automation/` files fail Prettier and `format:check` omits `automation/`. |
| Page Objects and locator strategy | 8 | 10 | 5 real ParaBank POMs + 3 components using stable IDs/`getByRole`; `DataTableComponent` is dead code. |
| Test quality and assertions | 12 | 15 | Independent integer-cents oracle verified on live `$50.00` transfer; `api/smoke.spec.ts` uses shared `john`/`demo`. |
| API and hybrid architecture | 8 | 10 | 7 typed clients + Zod schemas + `text/plain` error handling + live UI->API hybrid test; 5 of 7 clients not yet exercised in tests. |
| Test data and isolation | 8 | 10 | Collision-resistant `CustomerDataFactory` (`mg_*`, `000-00-XXXX` SSN) isolates UI/hybrid tests; public demo lacks single-customer `DELETE`. |
| Reliability and synchronization | 4 | 5 | Zero fixed sleeps; explicit `#accountTable` & `select option` waits. |
| Reporting and debugging | 4 | 5 | HTML report, `allure-results`, trace/screenshot/video verified; Allure HTML CLI generation not executed. |
| Security and Git hygiene | 4 | 5 | `.env` & `playwright/.auth/` gitignored, host allowlist active, `maskSensitiveData` tested; `npm audit` flags `zod <4.6.6`. |
| Documentation and reproducibility | 3 | 5 | `docs/api-contracts.md` & `browser-execution-guide.md` accurate; `README.md` & `plan.md` outdated. |
| **Total** | **81** | **100** | |

---

## 3. Hiring Manager & ShopFlow Comparison
- **Differentiation from ShopFlow:** Demonstrates TypeScript strict mode, native Playwright `test.extend` fixtures, `APIRequestContext` + Zod runtime contract validation, integer-cents banking math, and Trace Viewer diagnostics—distinct from Java/Selenium/Cucumber/TestNG.
- **Defensible Resume Claims:** Playwright + TypeScript strict framework, custom fixtures, POM + component composition, `APIRequestContext` + Zod validation, integer-cents financial assertions, Faker.js synthetic data isolation, HTML/Allure/Trace diagnostics.
- **Unsupported Claims (Do Not Claim Yet):** Cross-browser execution (`firefox`/`webkit` not yet run), CI/CD GitHub Actions execution (`.github/` missing), visual regression, axe-core accessibility, or full banking regression coverage.
