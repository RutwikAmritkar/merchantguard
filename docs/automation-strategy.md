# MerchantGuard — Playwright Automation & Test Strategy

> **Phase 0 Design Document** — Defines the native Playwright architecture, authentication/isolation model, risk-based test strategy, and Requirement Traceability Matrix (RTM).

---

## 1. Native Playwright Architecture

MerchantGuard is built strictly around **Playwright Test** and **TypeScript strict mode**:

- **No Selenium Patterns:** No `DriverFactory`, no `ThreadLocal`, no generic `BasePage` inheritance hierarchy. Playwright's built-in `browser`, `context`, and `page` lifecycle manages isolation natively.
- **Fixtures (`automation/fixtures/`):**
  - *Worker-scoped fixtures:* Pre-authenticated storage state generation per role (`platform_admin`, `merchant_admin`, `merchant_operator`, `read_only_viewer`) or shared immutable read-only reference data.
  - *Test-scoped fixtures:* Role-bound `APIRequestContext` clients, isolated `BrowserContext` instances, Page/Component objects, and an automatic `cleanupRegistry` that deletes test-created records in `teardown` even when a test fails.
- **Page Objects & Component Objects (`automation/pages/`, `automation/components/`):**
  - Prefer Playwright user-facing locators (`getByRole`, `getByLabel`, `getByText`, `getByTestId`).
  - Rely on locator auto-waiting and web-first assertions (`await expect(locator).toBeVisible()`); zero `page.waitForTimeout()` fixed sleeps.
- **Typed API Clients & Zod Validation (`automation/api/`):**
  - Wrap `APIRequestContext` with typed methods and validate responses against `packages/contracts` Zod schemas to catch contract drift immediately.
- **Data Factories & Assertions (`automation/test-data/`, `automation/assertions/`):**
  - `@faker-js/faker` generates unique synthetic names, emails, and `referenceId`s per test; deterministic datasets cover boundary values (`99`, `100`, `100_000_000`, `100_000_001`).

---

## 2. Authentication & Test Isolation Strategy

- **Storage State Management:**
  - A setup project authenticates each test role once and writes `.auth/<role>.json` (strictly gitignored—never committed).
  - Tests needing unauthenticated or disabled-user flows use a fresh `browser.newContext({ storageState: { cookies: [], origins: [] } })`.
- **Parallel-Safe Data Isolation:**
  - Authentication reuse is separated from business data isolation: mutating tests create their own synthetic merchant or unique `referenceId` via API prerequisites, preventing parallel worker collisions.
  - Cross-tenant tests provision two independent merchants (Tenant A & Tenant B) and verify isolation at API and UI layers.

---

## 3. Advanced Testing Capabilities & Separation of Concerns

- **Mocked vs. Real Integration Separation:**
  - `tests/ui/` network-intercepted tests (`page.route()` / HAR replay) validate UI error banners, loading states, and edge-case payloads—explicitly tagged `@mocked` because mocked responses do **not** prove backend correctness.
  - `tests/api/`, `tests/hybrid/`, `tests/rbac/`, and `tests/webhooks/` run against the live local Docker Compose stack (`api-server` + PostgreSQL) to prove real end-to-end correctness.
- **Authorized Local DB Validation:** `automation/utils/` connects strictly to the local test PostgreSQL instance to assert ledger/integer minor-unit integrity (`transactions.refunded_amount_minor`, `settlement_items`) after UI/API workflows.
- **Visual & Accessibility:**
  - `tests/visual/` uses `await expect(page).toHaveScreenshot()` on key deterministic views.
  - `tests/accessibility/` uses `@axe-core/playwright` to assert zero critical/serious WCAG violations.
- **Execution & Reporting:**
  - Playwright projects across `chromium`, `firefox`, `webkit` (cross-browser on P0/P1 UI), parallel workers, CI sharding (`--shard=x/y`), Playwright Trace Viewer (`on-first-retry`), HTML report, and Allure reporting.

---

## 4. Risk-Based Test Strategy

### Priority Classification
- **P0 (Critical):** Authentication, RBAC authorization, tenant isolation, transaction creation & limits, refund limits & concurrency, integer financial correctness, idempotency, webhook HMAC integrity & replay/retry.
- **P1 (High):** Merchant onboarding state machine, settlement calculation & rounding, dashboard aggregation accuracy, search/filtering/pagination, cross-browser compatibility.
- **P2 (Medium/Low):** Secondary modules (Invoices, Disputes—only after P0/P1 stability), secondary visual regression checks, non-critical navigation.

### Test Design Techniques Applied
- **Equivalence Partitioning & Boundary Value Analysis (BVA):** Transaction amounts (`99`, `100`, `100_000_000`, `100_000_001`), refund amounts (`0`, `1`, `remaining`, `remaining + 1`), pagination bounds.
- **Decision Tables:** RBAC role-permission matrix (`4 roles × 13 capabilities`).
- **State Transition Testing:** Merchant onboarding (`6 states`), Transaction lifecycle (`5 states`), Settlement (`4 states`).
- **Negative & Idempotency Testing:** Disabled users, expired sessions, invalid HMAC signatures, external webhook URLs, conflicting `Idempotency-Key` payloads.

---

## 5. Requirement Traceability Matrix (RTM)

| Req ID | Requirement Area | Priority | Test Design Technique | Automation Layer |
| :--- | :--- | :---: | :--- | :--- |
| `REQ-AUTH-01` | Login, logout, invalid credentials, disabled user, session expiry | P0 | Equivalence Partitioning, Negative | API, UI |
| `REQ-RBAC-01` | 4-role permission enforcement (UI + API) | P0 | Decision Table | RBAC (API + UI) |
| `REQ-TEN-01` | Cross-tenant isolation (Merchant A vs Merchant B) | P0 | Negative, Security Boundary | RBAC, API |
| `REQ-TXN-01` | Transaction creation, simulation (`SUCCEEDED`/`FAILED`/`PENDING`), limits | P0 | BVA, State Transition | API, Hybrid, DB |
| `REQ-IDEM-01` | Idempotency replay (`X-Idempotency-Replayed`) & payload conflict (`409`) | P0 | Negative, Equivalence Partitioning | API |
| `REQ-REF-01` | Full, partial, multiple partial refunds & cumulative limit guard | P0 | BVA, State Transition, Concurrency | API, Hybrid, DB |
| `REQ-FIN-01` | Integer minor-unit precision & half-up rounding | P0 | BVA, Worked-Example Verification | API, DB |
| `REQ-WH-01` | HMAC-SHA256 signature, duplicate event ID, local-only URL, bounded retry | P0 | Negative, State Transition | Webhooks |
| `REQ-MRC-01` | Merchant CRUD, search/filter, onboarding state machine | P1 | State Transition, Negative | API, Hybrid |
| `REQ-SET-01` | Settlement gross, fee, refund adjustment, net calculation | P1 | Worked-Example, State Transition | API, Hybrid, DB |
| `REQ-DSH-01` | Dashboard totals & UTC date-range boundary accuracy | P1 | BVA, Data-Driven | Hybrid, DB |
| `REQ-UI-01` | Cross-browser UI, mocked error states, axe-core a11y, visual snapshots | P1/P2 | Network Interception, Visual, A11y | UI, Visual, A11y |
