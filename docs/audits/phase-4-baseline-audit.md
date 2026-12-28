# MerchantGuard — Phase 4 Baseline Audit

## 1. Current Repository & Quality Baseline
- **Active Branch:** `feat/parabank-automation-integration`
- **Test Counts at Phase 4 Start:**
  - UI tests: `26` (across 10 spec files in `automation/tests/ui/`)
  - API tests: `3` (`automation/tests/api/smoke.spec.ts`) + `1` setup (`api.setup.ts`)
  - Hybrid tests: `1` (`automation/tests/hybrid/smoke.spec.ts`)
  - Offline framework utility tests: `6` (`automation/tests/framework/framework-utilities.spec.ts`)
- **Existing API Clients (7 classes in `automation/api/clients/parabank.clients.ts`):** `AuthenticationApiClient`, `CustomerApiClient`, `AccountApiClient`, `TransactionApiClient`, `TransferApiClient`, `BillPaymentApiClient`, `LoanApiClient`.
- **Quality Checks:** `typecheck:automation` PASS, `lint:automation` PASS, `format:check` PASS, `test:framework` 6/6 PASS, `npm audit --omit=dev` **0 vulnerabilities** (`zod@^4.6.7`).
- **Known Phase 3 Limitation:** Public ParaBank demo (`parabank.parasoft.com`) can trigger a Cloudflare anti-bot challenge during high-volume sequential runs (`AUTH-001` in Phase 3). Phase 4 API runs will use conservative 1-worker batches.
