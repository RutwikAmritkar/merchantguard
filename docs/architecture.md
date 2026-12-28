# MerchantGuard — Application Architecture

> **Phase 0 Design Document** — Describes the target Application Under Test (AUT) architecture. No endpoints or UI components are implemented in Phase 0.

---

## 1. System Architecture Overview

MerchantGuard is a **lightweight monolithic web application** built specifically as a deterministic fintech testing sandbox:

- **Frontend (`apps/merchant-portal`):** React + TypeScript + Vite SPA with accessible UI primitives (semantic HTML, ARIA roles, keyboard navigation, and stable `data-testid` attributes where semantic roles are insufficient).
- **Backend (`apps/api-server`):** Node.js LTS + Express + TypeScript REST API using Zod for request/response validation, parameterized SQL queries, and structured JSON error responses.
- **Shared Contracts (`packages/contracts`):** Shared TypeScript types, Zod schemas, enums, and financial constants consumed by frontend, backend, and Playwright tests.
- **Database:** PostgreSQL with versioned SQL migrations and deterministic synthetic seed data.
- **Infrastructure:** Docker Compose orchestrating `postgres`, `api-server`, and `merchant-portal` with `/health` and `/ready` endpoints.

---

## 2. Role-Based Access Control (RBAC) & Tenant Isolation

### 2.1 Roles
1. **`platform_admin`** (`Platform Administrator`): Cross-tenant governance—reviews/approves/rejects/suspends merchants, manages platform users, views global audit logs and system-wide metrics.
2. **`merchant_admin`** (`Merchant Administrator`): Full control within their assigned `merchant_id`—manages merchant profile, merchant users, transactions, refunds, settlements, dashboard, and webhook configs.
3. **`merchant_operator`** (`Merchant Operator`): Operational access within their assigned `merchant_id`—creates/views transactions, issues refunds, views settlements/dashboard/webhooks; cannot manage users or modify merchant profile/status.
4. **`read_only_viewer`** (`Read-Only Viewer`): Read-only visibility within their assigned `merchant_id`—views transactions, refunds, settlements, and dashboard; cannot mutate any state.

### 2.2 Role-Permission Matrix

| Capability | `platform_admin` | `merchant_admin` | `merchant_operator` | `read_only_viewer` |
| :--- | :---: | :---: | :---: | :---: |
| Login / Logout / Refresh / Me | Yes | Yes | Yes | Yes |
| Create Merchant | Yes | No | No | No |
| View Merchant(s) | All | Own Tenant | Own Tenant | Own Tenant |
| Update Merchant Profile | Any | Own (Draft/Approved) | No | No |
| Transition Merchant Status | Yes (Review/Approve/Reject/Suspend) | Submit Draft Only | No | No |
| Manage Merchant Users | All | Own Tenant | No | No |
| Create / Simulate Transaction | Yes (specify `merchant_id`) | Own Tenant | Own Tenant | No |
| View Transactions | All | Own Tenant | Own Tenant | Own Tenant |
| Issue Refund | Yes | Own Tenant | Own Tenant | No |
| View Refunds | All | Own Tenant | Own Tenant | Own Tenant |
| Trigger / View Settlements | All | Own (View) | Own (View) | Own (View) |
| View Dashboard Metrics | All / Filtered | Own Tenant | Own Tenant | Own Tenant |
| Configure / Trigger Webhooks | All | Own Tenant | View / Retry Own | View Own |
| View Audit Logs | All | Own Tenant | No | No |

### 2.3 Tenant Isolation Rules
- Every tenant-scoped table includes `merchant_id` (UUID).
- Backend middleware extracts `user_id`, `role`, and `merchant_id` from the authenticated session/JWT—never trusting a client-supplied `merchant_id` for non-`platform_admin` users.
- Cross-tenant access attempts (e.g., Merchant A user requesting Merchant B's transaction ID) MUST return `403 Forbidden` or `404 Not Found` (consistent policy: `403` when tenant mismatch is explicit on merchant-scoped route, `404` when querying resource by ID scoped to `WHERE id = $1 AND merchant_id = $2` to prevent ID enumeration).
- Frontend hides unauthorized controls, and backend enforces all permissions independently.

---

## 3. Core State Machines

### 3.1 Merchant Onboarding State Machine
- **States:** `DRAFT`, `SUBMITTED`, `UNDER_REVIEW`, `APPROVED`, `REJECTED`, `SUSPENDED`
- **Valid Transitions:**
  - `DRAFT` → `SUBMITTED` (`merchant_admin` or `platform_admin`)
  - `SUBMITTED` → `UNDER_REVIEW` (`platform_admin`)
  - `UNDER_REVIEW` → `APPROVED` (`platform_admin`)
  - `UNDER_REVIEW` → `REJECTED` (`platform_admin`, requires rejection reason)
  - `REJECTED` → `DRAFT` (`merchant_admin` or `platform_admin`, for resubmission)
  - `APPROVED` → `SUSPENDED` (`platform_admin`, requires reason)
  - `SUSPENDED` → `APPROVED` (`platform_admin`)
- **Invalid Transitions:** Any other transition (e.g., `DRAFT` → `APPROVED`, `REJECTED` → `APPROVED`, `SUSPENDED` → `DRAFT`) returns `409 Conflict` (`INVALID_STATE_TRANSITION`).
- **Operational Guard:** Only `APPROVED` merchants can create transactions or receive settlements.

### 3.2 Transaction State Machine
- **States:** `PENDING`, `SUCCEEDED`, `FAILED`, `PARTIALLY_REFUNDED`, `REFUNDED`
- **Valid Transitions:**
  - On creation: `PENDING` (default or async simulation), `SUCCEEDED` (immediate success simulation), or `FAILED` (immediate failure simulation)
  - `PENDING` → `SUCCEEDED` | `FAILED`
  - `SUCCEEDED` → `PARTIALLY_REFUNDED` (when `0 < cumulative_refunded < amount_minor`)
  - `SUCCEEDED` → `REFUNDED` (when `cumulative_refunded == amount_minor`)
  - `PARTIALLY_REFUNDED` → `PARTIALLY_REFUNDED` (additional partial refund where `cumulative_refunded < amount_minor`)
  - `PARTIALLY_REFUNDED` → `REFUNDED` (when `cumulative_refunded == amount_minor`)
- **Invalid Transitions:** Refunds against `PENDING`, `FAILED`, or `REFUNDED` transactions are rejected with `409 Conflict` (`INVALID_TRANSACTION_STATE`).

### 3.3 Settlement State Machine
- **States:** `PENDING`, `PROCESSING`, `COMPLETED`, `FAILED`
- **Valid Transitions:**
  - `PENDING` → `PROCESSING` → `COMPLETED` | `FAILED`
  - `FAILED` → `PROCESSING` (manual retry by `platform_admin`)

### 3.4 Webhook Delivery State Machine
- **States:** `PENDING`, `DELIVERED`, `RETRYING`, `FAILED`
- **Semantics:**
  - Local-only destination URL allowlist (e.g., `http://localhost:*`, `http://127.0.0.1:*`, `http://api-server:*`). External callback URLs are rejected with `400 Bad Request` (`INVALID_WEBHOOK_URL`).
  - Bounded retries: maximum **3** attempts (`attempt_count <= 3`), transitioning `PENDING` → `RETRYING` → `DELIVERED` or `FAILED`.
  - Every delivery includes `X-MerchantGuard-Signature` (HMAC-SHA256) and `X-MerchantGuard-Event-Id` (UUID) for consumer deduplication.
