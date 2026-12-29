# Fresh-Clone Reproducibility Verification

**Date:** 2026-12-27  
**Environment:** Windows 11, Node `v24.19.0`, npm `11.17.0`  
**Scope:** Isolated clean directory (`%TEMP%\mg-fresh-*`) copied without `node_modules`, `.env`, `artifacts/`, `playwright/.auth/`, `playwright-report/`, `blob-report/`, `allure-results/`, or `test-results/`.

---

## Verified Steps & Results

| Step | Command | Result | Details |
| --- | --- | --- | --- |
| 1. Environment config | `Copy-Item .env.example .env` | **PASS** | Default `public-demo` target configured |
| 2. Clean install | `npm.cmd ci` | **PASS** | 128 packages installed in 8s; `0 vulnerabilities` |
| 3. Static quality gates | `npm.cmd run quality:check` | **PASS** | `tsc --noEmit`, `eslint`, `prettier --check` passed (0 errors) |
| 4. Offline framework suite | `npm.cmd run test:framework` | **PASS** | `14 passed (3.1s)` |
| 5. Reliability report & dashboard | `npm.cmd run report:reliability` | **PASS** | Generated `artifacts/dashboard/index.html` and `artifacts/summaries/latest.md` (`Gate: PASS`) |

## Limitations

- Playwright browser binaries were already present in the OS-level Playwright cache (`%LOCALAPPDATA%\ms-playwright`); on a brand-new machine or CI runner, `npx playwright install chromium` (or `--with-deps` on Linux) is required before running browser projects.
- Post-push fresh `git clone` of the published remote commit remains pending user approval to push.
