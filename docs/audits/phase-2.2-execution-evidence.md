# MerchantGuard — Phase 2.2 Runtime Execution Evidence

## Environment Versions
- **Node.js:** `v24.19.0`
- **npm:** `11.17.0`
- **Playwright:** `1.66.1`
- **TypeScript:** `5.9.3`
- **Active Branch:** `feat/parabank-automation-integration`

---

## Executed Commands & Observed Results

| Command | Status | Discovered | Passed | Failed | Duration | Notes |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| `npm.cmd run typecheck:automation` | **PASS** | — | — | 0 | ~3s | 0 TypeScript errors |
| `npm.cmd run lint:automation` | **PASS** | — | — | 0 | ~3s | 0 ESLint errors/warnings |
| `npm.cmd run format:check` | **FAIL** | 25 legacy files | — | 25 | ~4s | Checks `apps/`/`packages/` only; omits `automation/` |
| `npx.cmd prettier --check "automation/**/*.ts" playwright.config.ts` | **FAIL** | 29 files | 22 | 7 | ~2s | 7 `automation/` files need formatting |
| `npm.cmd run test:framework` | **PASS** | 6 | 6 | 0 | 5.4s | Offline utility tests (`framework` project) |
| `npm.cmd run test:smoke` | **PASS** | 8 | 8 | 0 | 56.1s | 4 UI (`chromium`), 1 Hybrid (`chromium`), 3 API (`api`) |
| `npx.cmd playwright test --project=chromium --headed --grep "rejects invalid credentials on login page"` | **PASS** | 1 | 1 | 0 | 24.2s | Headed Chromium verified |
| `npx.cmd playwright test --project=api --workers=2` | **PASS** | 3 | 3 | 0 | 8.0s | 2-worker parallel API execution verified |
| `npm.cmd audit --omit=dev` | **WARN** | — | — | — | ~4s | 1 high advisory (`zod <4.6.6`) |
