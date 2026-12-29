# MerchantGuard — ParaBank Migration Audit

> **Migration Branch:** `feat/parabank-automation-integration`  
> **New Official AUT:** ParaBank by Parasoft (`https://parabank.parasoft.com/parabank/`)  
> **Audit Date:** 2026-12-26

---

## 1. Existing Repository Classification

| Artifact / Directory | Classification | Action Taken / Planned |
| :--- | :--- | :--- |
| `package.json`, `tsconfig.base.json`, `tsconfig.automation.json`, `eslint.config.mjs`, `.prettierrc`, `.gitignore` | **Reusable with modification** | Updated scripts, env config, and ESLint rules for ParaBank |
| `playwright.config.ts`, `automation/config/*` | **Reusable with modification** | Replaced localhost `webServer` & merchant config with `BASE_URL` / `API_BASE_URL` for ParaBank |
| `automation/fixtures/*`, `automation/lifecycle/resource-registry.ts`, `automation/utils/logger.ts` | **Reusable with modification** | Realigned fixtures to ParaBank Page Objects, API clients, and synthetic customer isolation |
| `automation/utils/financial.ts`, `automation/test-data/factories/index.ts` | **Reusable with modification** | Removed settlement/refund rules; added ParaBank USD balance/debit/credit/bill-pay math & customer factories |
| `automation/pages/*`, `automation/components/*`, `automation/api/clients/*`, `automation/api/schemas/*` | **Obsolete (Merchant Portal)** | Replaced custom merchant-portal Page Objects & API clients with verified ParaBank equivalents |
| `automation/tests/setup/auth.setup.ts`, `automation/tests/{ui,api,hybrid}/smoke.spec.ts` | **Obsolete (Merchant Portal)** | Replaced with ParaBank UI, API, and Hybrid smoke suites |
| `apps/api-server`, `apps/merchant-portal`, `packages/contracts`, `docker-compose.yml` | **Obsolete (Custom AUT)** | Retained in repo history as legacy Phase 1 custom-app attempt, excluded from active automation config and roadmap |
| `JS101-Programs/`, `JS102/` (408 unstaged deletions) | **Unrelated legacy files** | Preserved untouched in working tree pending user approval |
| `docs/parabank-migration-audit.md`, `docs/api-contracts.md` | **Missing (Required)** | Created in Phase 2.1 |
