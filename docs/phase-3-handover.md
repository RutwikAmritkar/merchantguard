# MerchantGuard — Phase 3 Handover

## 1. Milestone 0 Remediation (Completed & Verified)
- Rewrote `README.md` and `plan.md` for ParaBank (`F-01`).
- Removed retired `apps/`, `packages/`, `docker-compose.yml`, and obsolete `package.json` workspaces/scripts; updated `format` & `format:check` to include `automation/**/*.ts` and `playwright.config.ts` (`F-02`, `F-03`).
- Removed unused `automation/components/data-table.component.ts` (`F-04`) and `"x-merchantguard-signature"` (`F-06`).
- Added `automation/tests/setup/api.setup.ts` (`api-setup` project) so `automation/tests/api/smoke.spec.ts` uses an owned synthetic customer instead of `john`/`demo` (`F-07`).
- Upgraded `zod` to `^4.6.7` (`npm install` -> **0 vulnerabilities**, `F-09`).

## 2. Phase 3 Banking UI Modules Implemented
- **New Page Objects (5):** `AccountDetailsPage`, `BillPayPage`, `FindTransactionsPage`, `UpdateProfilePage`, `RequestLoanPage` (total **10** ParaBank Page Objects).
- **Test Suites (`automation/tests/ui/`):**
  - `authentication/login.spec.ts` (5 tests) & `authentication/registration.spec.ts` (3 tests)
  - `accounts/account-overview.spec.ts` (2 tests) & `accounts/open-account.spec.ts` (2 tests)
  - `transfers/transfer-funds.spec.ts` (3 tests)
  - `payments/bill-pay.spec.ts` (3 tests)
  - `transactions/find-transactions.spec.ts` (2 tests)
  - `profile/update-profile.spec.ts` (2 tests)
  - `loans/request-loan.spec.ts` (2 tests)
  - `e2e/banking-journeys.spec.ts` (2 tests)

## 3. Verification Results
- `npm.cmd run typecheck:automation` — **PASS** (0 errors)
- `npm.cmd run lint:automation` — **PASS** (0 errors, 0 warnings)
- `npm.cmd run format:check` — **PASS** (all files formatted)
- `npm.cmd run test:framework` — **PASS** (`6/6` offline tests, 3.7s)
- `npm.cmd run test:regression` — **30/31 PASS** (4.5m):
  - `api-setup`: 1/1 PASS
  - `api`: 3/3 PASS
  - `hybrid`: 1/1 PASS
  - `ui`: 25/26 PASS (`AUTH-001` hit a Cloudflare "Performing security verification" anti-bot challenge on `parabank.parasoft.com`, Ray ID `a6ffc6c089114433` — classified as **Public Demo / Environment Limitation**).
