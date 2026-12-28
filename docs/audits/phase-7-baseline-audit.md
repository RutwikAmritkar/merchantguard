# MerchantGuard — Phase 7 Baseline Audit

## 1. Environment & Version Baseline
- **Branch:** `feat/parabank-automation-integration`
- **Node.js / npm:** `v24.19.0` / `11.17.0`
- **Playwright / TypeScript:** `1.59.1` (`@playwright/test`, CLI `1.66.1`) / `5.8.2` (`tsc` `5.9.3`)
- **Test Definitions:**
  - `framework`: `8` offline tests
  - `ui` (`chromium`/`firefox`/`webkit`): `26` tests
  - `api`: `23` tests (+ `1` `api-setup`)
  - `hybrid`: `18` tests (`17` active + `1` `test.fixme`)
  - `advanced`: `27` tests (`12` `advanced-network`, `6` `visual`, `5` `accessibility`, `4` `responsive`)
- **Quality Checks:** `typecheck:automation` PASS, `lint:automation` PASS, `format:check` PASS, `test:framework` 8/8 PASS, `npm audit --omit=dev` **0 vulnerabilities**.
- **Pre-Phase 7 Gaps:** `.github/` workflows missing, `Dockerfile`/`.dockerignore` missing, `firefox` and `webkit` not yet installed/verified, sharding + Blob `merge-reports` not yet verified.
- **Host Note:** Docker CLI is not installed on this Windows host (will be verified via GitHub Actions `docker-validation.yml` once pushed with approval, and explicitly reported as locally blocked).
