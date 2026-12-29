# MerchantGuard — Phase 6 Baseline Audit

## 1. Repository & Test Baseline
- **Active Branch:** `feat/parabank-automation-integration`
- **Test Definitions at Phase 6 Start:**
  - Offline framework tests: `7` (`framework-utilities.spec.ts`)
  - UI tests: `26` (`automation/tests/ui/`)
  - API tests: `23` (`automation/tests/api/`) + `1` setup (`api.setup.ts`)
  - Hybrid tests: `18` (`automation/tests/hybrid/`, including `1` `test.fixme` for `HYB-PROF-001`)
- **Playwright Projects:** `api-setup`, `chromium`, `hybrid`, `firefox`, `webkit`, `api`, `framework`.
- **Quality Checks:** `typecheck:automation` PASS, `lint:automation` PASS, `format:check` PASS, `test:framework` 7/7 PASS, `npm audit --omit=dev` **0 vulnerabilities**.
- **Pre-Phase 6 Gaps:** No `@axe-core/playwright`, no `automation/network/` interception/mocking/HAR utilities, no `toHaveScreenshot` visual baselines, and no responsive/device emulation tests yet.
