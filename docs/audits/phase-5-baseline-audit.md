# MerchantGuard — Phase 5 Baseline Audit

## 1. Phase 3 & Phase 4 Baseline Status
- **Active Branch:** `feat/parabank-automation-integration`
- **Test Definitions at Phase 5 Start:**
  - Offline framework tests: `6` (`framework-utilities.spec.ts`)
  - UI tests: `26` (across 10 files in `automation/tests/ui/`)
  - API tests: `23` (across 8 files in `automation/tests/api/`) + `1` setup (`api.setup.ts`)
  - Hybrid tests: `1` (`automation/tests/hybrid/smoke.spec.ts`)
- **Quality Checks:** `typecheck:automation` PASS, `lint:automation` PASS, `format:check` PASS, `test:framework` 6/6 PASS, `npm audit --omit=dev` **0 vulnerabilities** (`zod@^4.6.7`).
- **Existing Auth & Isolation:** Each mutating UI test uses `registeredCustomer` (fresh UI-registered synthetic customer per test). `storageState` reuse is not yet implemented, and `chromium` project currently matches both `ui/` and `hybrid/` (Phase 5 separates `hybrid` into its own project to avoid duplicate execution).
