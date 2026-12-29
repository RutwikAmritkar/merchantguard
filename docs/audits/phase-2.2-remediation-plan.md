# MerchantGuard — Phase 2.2 Corrective Action Plan

> **Audit Rule:** No framework changes are implemented until approved.

## 1. Required Before Phase 3 (Pre-Phase 3 Cleanup)
1. **`F-01` — Update `README.md` and `plan.md`:** Replace custom merchant-portal/Express/PostgreSQL references with ParaBank banking automation scope, actual `npm.cmd` scripts, and Phase 3–9 roadmap. *(Effort: 15 min)*
2. **`F-02` & `F-03` — Clean `package.json` & Format `automation/`:** Update `format:check` and `format` in `package.json` to target `automation/**/*.ts` and `playwright.config.ts`, remove or mark legacy `db:*`/`dev`/`build` scripts, and run Prettier `--write` on `automation/`. *(Effort: 10 min)*
3. **`F-04` — Remove Dead Code:** Delete unused `automation/components/data-table.component.ts`. *(Effort: 2 min)*

## 2. Recommended During Phase 3
4. **`F-05` & `F-06` — Minor Cleanup:** Remove unused `AUTH_DIR`/`CUSTOMER_STORAGE_STATE_PATH` (or implement `storageState` reuse where reliable) and `"x-merchantguard-signature"` from `logger.ts`. *(Effort: 5 min)*
5. **`F-07` — Dedicated Customer Isolation in API Tests:** Ensure mutating Phase 3/4 API tests use `registeredCustomer` rather than shared `john`/`demo`.

## 3. Deferred to Later Phases (Phase 4–9)
6. **`F-08` — GitHub Actions CI (`.github/workflows/`):** Add automated typecheck, lint, format, and `test:framework` pipeline (plus gated manual/scheduled ParaBank smoke run).
7. **Archive/Remove Legacy `apps/`, `packages/`, `docker-compose.yml`, and Phase 0/1 Docs:** Decide whether to remove `apps/`, `packages/`, and `docker-compose.yml` from `feat/parabank-automation-integration` to keep the portfolio repo 100% focused on ParaBank automation.
