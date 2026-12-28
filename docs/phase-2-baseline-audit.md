# MerchantGuard — Phase 2 Baseline Audit

## 1. Repository & Git Baseline
- **Active Branch:** `feat/merchantguard-foundation` (tracking `origin/main` at `2cdd847`).
- **Working Tree:** 408 unstaged deletions for legacy `JS101-Programs/` and `JS102/` remain preserved; Phase 0/1 files are untracked/modified awaiting approval.
- **Node.js / npm:** `v24.19.0` / `npm.cmd` `11.17.0`.

## 2. Phase 1 Application Baseline
- **Workspaces:** `@merchantguard/contracts`, `@merchantguard/api-server`, `@merchantguard/merchant-portal` all build and pass `tsc --noEmit` and ESLint.
- **Unit Tests:** 8/8 unit tests in `apps/api-server/tests/unit/` pass offline.
- **Implemented Modules:** Auth (`httpOnly` `mg_session` cookie + PostgreSQL `sessions`), 4-role RBAC + tenant isolation, Merchants (6-state machine), Transactions (`Idempotency-Key`), Refunds (`SELECT ... FOR UPDATE`), Settlements (integer half-up math), Dashboard SQL aggregation, Webhooks (HMAC-SHA256 + bounded retries), Audit logs.
- **Frontend Routes:** `/login`, `/dashboard`, `/merchants`, `/transactions`, `/refunds`, `/settlements`, `/webhooks`, `/users`, `/audit-logs`.

## 3. Environment & Runtime Blockers
- **PostgreSQL (`127.0.0.1:5432`):** PostgreSQL 18.4 service is running, but `db:migrate` fails with `password authentication failed for user "postgres"` because `.env` uses the `.env.example` placeholder password rather than the host's PostgreSQL password.
- **Docker:** `docker` / `docker compose` is not installed on this Windows host.
- **Impact on Phase 2:**
  - Framework architecture, TypeScript strict config, Playwright config, fixtures, Page Objects, Components, API clients, Zod validators, Faker factories, resource registry, financial utilities, offline framework tests, and Playwright test discovery can all be built and verified.
  - Live UI/API/Hybrid smoke tests requiring PostgreSQL authentication and seeded users cannot pass against the DB until `.env` has valid local PostgreSQL credentials or Docker is available.
