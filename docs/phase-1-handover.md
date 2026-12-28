# MerchantGuard — Phase 1 Handover & Phase 2 Automation Readiness

## 1. Implementation Summary
- **Monorepo Workspaces:** `@merchantguard/contracts`, `@merchantguard/api-server`, `@merchantguard/merchant-portal`.
- **Backend (`apps/api-server`):**
  - Config (`src/config/env.ts`), centralized error handling (`src/errors/AppError.ts`), structured JSON logger with secret redaction (`src/utils/logger.ts`), `scrypt` + HMAC-SHA256 + SHA-256 (`src/utils/crypto.ts`).
  - PostgreSQL pool, versioned SQL migration (`001_initial_schema.sql`), deterministic synthetic seed (`seed.ts`), and local test reset (`reset.ts`).
  - Auth (`httpOnly` `mg_session` cookie + PostgreSQL `sessions` table), 4-role RBAC + tenant isolation middleware (`auth.ts`, `rbac.ts`).
  - Domain & APIs: Health (`/health/live`, `/health/ready`), Auth, Users, Merchants (6-state onboarding machine), Transactions (payment simulator + `Idempotency-Key` with advisory lock + `idempotency_records`), Refunds (`SELECT ... FOR UPDATE` concurrency safety + cumulative limit guard), Settlements (integer half-up rounding + double-settlement prevention via `settlement_items`), Dashboard SQL aggregation, Webhooks (local-only URL allowlist, HMAC-SHA256, bounded 3-attempt retry, receiver dedup), Audit Logs.
- **Frontend (`apps/merchant-portal`):**
  - React 19 + TypeScript + Vite + React Router + TanStack Query.
  - Pages: Login, Dashboard, Merchants, Transactions (simulate payment + inline refund), Refunds, Settlements, Webhooks, Users, Audit Logs.

---

## 2. Application Access
- **Frontend URL:** `http://127.0.0.1:5173`
- **Backend URL:** `http://localhost:4000`
- **Health Endpoints:** `/health/live`, `/health/ready`
- **Synthetic Test Users (Password: `SandboxPass123!`):**
  - `admin@merchantguard.example` (`platform_admin`)
  - `acme.admin@merchantguard.example` (`merchant_admin`, Acme)
  - `acme.operator@merchantguard.example` (`merchant_operator`, Acme)
  - `acme.viewer@merchantguard.example` (`read_only_viewer`, Acme)
  - `beacon.admin@merchantguard.example` (`merchant_admin`, Beacon)
  - `beacon.operator@merchantguard.example` (`merchant_operator`, Beacon)
  - `disabled.user@merchantguard.example` (`merchant_operator`, Disabled)

---

## 3. Phase 2 Playwright Automation Readiness
- **UI Routes:** `/login`, `/dashboard`, `/merchants`, `/transactions`, `/refunds`, `/settlements`, `/webhooks`, `/users`, `/audit-logs`.
- **Locator Strategy:** All form fields use explicit `<label htmlFor>` associations, semantic buttons/headings/tables, `role="alert"` for feedback banners, `role="dialog"` for refund confirmation, and intentional `data-testid` attributes (`user-role-badge`, `kpi-successful-volume`, `kpi-successful-count`, `kpi-failed-count`, `kpi-pending-count`, `kpi-total-refunded`, `kpi-pending-settlement`).
- **Auth & Isolation Strategy for Phase 2:**
  - Generate per-role `.auth/<role>.json` storage states via `POST /api/v1/auth/login` (cookies).
  - Provision isolated synthetic merchants/transactions per test via API fixtures and clean up or reset via `db:reset` in local/CI test runs.
  - Ready for P0/P1 UI, API, Hybrid, RBAC, Tenant Isolation, Financial Boundary, Webhook, Visual, and Accessibility (`@axe-core/playwright`) suites.
