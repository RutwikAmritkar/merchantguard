# MerchantGuard — Phase 3 Preflight Remediation Report

| Finding | Action Taken | Verification |
| :--- | :--- | :--- |
| `F-01` | Rewrote `README.md` and `plan.md` to reflect ParaBank automation; removed active custom-app references. | Verified |
| `F-02` | Removed obsolete `workspaces`, `apps/`, `packages/`, `docker-compose.yml`, and `db:*`/`dev`/`build` scripts; updated `format` / `format:check` to cover `automation/**/*.ts` and `playwright.config.ts`. | `npm.cmd run format:check` PASS |
| `F-03` | Ran Prettier `--write` on `automation/` and `playwright.config.ts`. | `npm.cmd run format:check` PASS |
| `F-04` | Removed unused `automation/components/data-table.component.ts`. | `typecheck:automation` PASS |
| `F-05` & `F-06` | Removed `"x-merchantguard-signature"` from `automation/utils/logger.ts`; retained `AUTH_DIR` for `api-customer.json`. | `lint:automation` PASS |
| `F-07` | Added `automation/tests/setup/api.setup.ts` (`api-setup` project) to provision an owned synthetic customer; replaced `john`/`demo` in `automation/tests/api/smoke.spec.ts`. | `test:smoke` 9/9 PASS |
| `F-09` | Installed `zod@^4.6.7` directly in `package.json` and removed retired custom-app packages. | `npm.cmd install` -> **0 vulnerabilities** |
