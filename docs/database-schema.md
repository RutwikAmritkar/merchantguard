# [SUPERSEDED] MerchantGuard — Database Architecture

> **Status: SUPERSEDED (Phase 2.1)** — MerchantGuard migrated from a custom PostgreSQL/Express application to automating **ParaBank by Parasoft**. This Phase 0 design document is retained for historical reference only; no PostgreSQL database is used by the active automation framework.

---

## 1. Entity Relationship Diagram

```mermaid
erDiagram
    roles ||--o{ users : "assigned_to"
    users ||--o{ merchant_users : "belongs_to"
    merchants ||--o{ merchant_users : "has_members"
    merchants ||--o{ transactions : "owns"
    transactions ||--o{ refunds : "has_refunds"
    merchants ||--o{ settlements : "receives"
    settlements ||--o{ settlement_items : "contains"
    transactions ||--o| settlement_items : "settled_in"
    merchants ||--o{ webhook_events : "emits"
    webhook_events ||--o{ webhook_deliveries : "attempted_via"
    merchants ||--o{ idempotency_records : "scopes"
    merchants ||--o{ audit_logs : "records"
    users ||--o{ audit_logs : "actor"
```

---

## 2. Table Specifications

All primary keys use `UUID` (`gen_random_uuid()`), monetary amounts use `BIGINT` (integer minor units), and timestamps use `TIMESTAMPTZ` in UTC (`created_at`, `updated_at`).

### 2.1 `roles`
| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK` | |
| `name` | `VARCHAR(50)` | `UNIQUE NOT NULL` | `platform_admin`, `merchant_admin`, `merchant_operator`, `read_only_viewer` |
| `description` | `TEXT` | `NOT NULL` | |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | |

### 2.2 `users`
| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK` | |
| `email` | `VARCHAR(255)` | `UNIQUE NOT NULL` | Lowercased synthetic email |
| `password_hash` | `TEXT` | `NOT NULL` | Argon2id / bcrypt hash |
| `full_name` | `VARCHAR(120)` | `NOT NULL` | |
| `role_id` | `UUID` | `FK -> roles.id NOT NULL` | |
| `is_active` | `BOOLEAN` | `NOT NULL DEFAULT TRUE` | `false` = disabled user |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | |

### 2.3 `merchants`
| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK` | Tenant identifier |
| `name` | `VARCHAR(150)` | `NOT NULL` | Synthetic business name |
| `registration_code` | `VARCHAR(64)` | `UNIQUE NOT NULL` | Synthetic merchant code |
| `contact_email` | `VARCHAR(255)` | `NOT NULL` | |
| `currency` | `CHAR(3)` | `NOT NULL DEFAULT 'USD'` | `USD`, `EUR`, `GBP` |
| `status` | `VARCHAR(30)` | `NOT NULL DEFAULT 'DRAFT'` | `DRAFT`, `SUBMITTED`, `UNDER_REVIEW`, `APPROVED`, `REJECTED`, `SUSPENDED` |
| `status_reason` | `TEXT` | `NULL` | Rejection or suspension reason |
| `webhook_url` | `TEXT` | `NULL` | Local-only callback URL |
| `webhook_secret` | `TEXT` | `NULL` | HMAC-SHA256 signing secret |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | |

- **Indexes:** `idx_merchants_status (status)`, `idx_merchants_name (name)`.

### 2.4 `merchant_users`
| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK` | |
| `merchant_id` | `UUID` | `FK -> merchants.id NOT NULL` | Tenant ownership |
| `user_id` | `UUID` | `FK -> users.id NOT NULL` | |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | |

- **Unique Constraint:** `uq_merchant_users (merchant_id, user_id)`.
- **Indexes:** `idx_merchant_users_user_id (user_id)`.

### 2.5 `transactions`
| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK` | |
| `merchant_id` | `UUID` | `FK -> merchants.id NOT NULL` | Tenant ownership |
| `reference_id` | `VARCHAR(100)` | `NOT NULL` | Synthetic external reference |
| `amount_minor` | `BIGINT` | `NOT NULL CHECK (amount_minor >= 100 AND amount_minor <= 100000000)` | Integer minor units |
| `refunded_amount_minor` | `BIGINT` | `NOT NULL DEFAULT 0 CHECK (refunded_amount_minor >= 0 AND refunded_amount_minor <= amount_minor)` | Cumulative refunded |
| `currency` | `CHAR(3)` | `NOT NULL` | Matches merchant currency |
| `status` | `VARCHAR(30)` | `NOT NULL` | `PENDING`, `SUCCEEDED`, `FAILED`, `PARTIALLY_REFUNDED`, `REFUNDED` |
| `failure_code` | `VARCHAR(64)` | `NULL` | Populated on `FAILED` |
| `status_history` | `JSONB` | `NOT NULL DEFAULT '[]'` | Ordered status transitions + timestamps |
| `created_by` | `UUID` | `FK -> users.id NOT NULL` | |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | |

- **Unique Constraint:** `uq_transactions_merchant_ref (merchant_id, reference_id)`.
- **Indexes:** `idx_transactions_merchant_created (merchant_id, created_at DESC)`, `idx_transactions_merchant_status (merchant_id, status)`.

### 2.6 `refunds`
| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK` | |
| `merchant_id` | `UUID` | `FK -> merchants.id NOT NULL` | Tenant ownership |
| `transaction_id` | `UUID` | `FK -> transactions.id NOT NULL` | Parent transaction |
| `amount_minor` | `BIGINT` | `NOT NULL CHECK (amount_minor >= 1)` | Integer minor units |
| `currency` | `CHAR(3)` | `NOT NULL` | |
| `reason` | `VARCHAR(255)` | `NOT NULL` | |
| `status` | `VARCHAR(30)` | `NOT NULL DEFAULT 'COMPLETED'` | `COMPLETED`, `FAILED` |
| `created_by` | `UUID` | `FK -> users.id NOT NULL` | |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | |

- **Indexes:** `idx_refunds_transaction_id (transaction_id)`, `idx_refunds_merchant_created (merchant_id, created_at DESC)`.

### 2.7 `settlements`
| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK` | |
| `merchant_id` | `UUID` | `FK -> merchants.id NOT NULL` | Tenant ownership |
| `period_start` | `TIMESTAMPTZ` | `NOT NULL` | Inclusive UTC |
| `period_end` | `TIMESTAMPTZ` | `NOT NULL` | Inclusive UTC |
| `currency` | `CHAR(3)` | `NOT NULL` | |
| `gross_amount_minor` | `BIGINT` | `NOT NULL` | |
| `processing_fee_minor` | `BIGINT` | `NOT NULL` | |
| `refund_adjustments_minor` | `BIGINT` | `NOT NULL` | |
| `net_amount_minor` | `BIGINT` | `NOT NULL` | `gross - fee - refunds` |
| `status` | `VARCHAR(30)` | `NOT NULL DEFAULT 'PENDING'` | `PENDING`, `PROCESSING`, `COMPLETED`, `FAILED` |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | |

- **Indexes:** `idx_settlements_merchant_created (merchant_id, created_at DESC)`.

### 2.8 `settlement_items`
| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK` | |
| `settlement_id` | `UUID` | `FK -> settlements.id NOT NULL` | |
| `transaction_id` | `UUID` | `FK -> transactions.id UNIQUE NOT NULL` | Prevents double-settling a transaction |
| `gross_amount_minor` | `BIGINT` | `NOT NULL` | |
| `fee_amount_minor` | `BIGINT` | `NOT NULL` | |
| `refund_amount_minor` | `BIGINT` | `NOT NULL DEFAULT 0` | |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | |

### 2.9 `webhook_events` & `webhook_deliveries`
- **`webhook_events`:** `id (UUID PK)`, `merchant_id (UUID FK)`, `event_type (VARCHAR(64) NOT NULL)`, `resource_id (UUID NOT NULL)`, `payload (JSONB NOT NULL)`, `created_at (TIMESTAMPTZ)`.
  - Unique/Index: `idx_webhook_events_merchant_created (merchant_id, created_at DESC)`.
- **`webhook_deliveries`:** `id (UUID PK)`, `event_id (UUID FK -> webhook_events.id)`, `merchant_id (UUID FK)`, `target_url (TEXT NOT NULL)`, `attempt_number (INT NOT NULL CHECK (attempt_number BETWEEN 1 AND 3))`, `status (VARCHAR(30) NOT NULL)`, `http_status (INT NULL)`, `signature (TEXT NOT NULL)`, `response_body (TEXT NULL)`, `error_message (TEXT NULL)`, `created_at (TIMESTAMPTZ)`, `updated_at (TIMESTAMPTZ)`.
  - Index: `idx_webhook_deliveries_event_id (event_id)`.

### 2.10 `idempotency_records`
| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK` | |
| `merchant_id` | `UUID` | `FK -> merchants.id NOT NULL` | Tenant-scoped key |
| `endpoint` | `VARCHAR(120)` | `NOT NULL` | e.g., `POST:/api/v1/transactions` |
| `idempotency_key` | `VARCHAR(128)` | `NOT NULL` | |
| `request_hash` | `CHAR(64)` | `NOT NULL` | SHA-256 hex digest |
| `response_status` | `INT` | `NOT NULL` | |
| `response_body` | `JSONB` | `NOT NULL` | |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | |

- **Unique Constraint:** `uq_idempotency_scope (merchant_id, endpoint, idempotency_key)`.

### 2.11 `audit_logs`
| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK` | |
| `merchant_id` | `UUID` | `FK -> merchants.id NULL` | Nullable for platform-wide actions |
| `actor_user_id` | `UUID` | `FK -> users.id NOT NULL` | |
| `action` | `VARCHAR(80)` | `NOT NULL` | e.g., `MERCHANT_APPROVED`, `REFUND_ISSUED` |
| `entity_type` | `VARCHAR(50)` | `NOT NULL` | |
| `entity_id` | `UUID` | `NOT NULL` | |
| `metadata` | `JSONB` | `NOT NULL DEFAULT '{}'` | |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | |

- **Indexes:** `idx_audit_logs_merchant_created (merchant_id, created_at DESC)`.

---

## 3. Controlled Test Data Isolation & Reset Strategy

- **No Generic Production Cleanup:** The API server will **not** expose any unguarded `DELETE /reset` or `TRUNCATE` endpoint in production-like configurations.
- **Test-Only Reset Script (`scripts/reset-test-db.ts`):** Runs locally or in CI against the dedicated Docker Compose test database (`NODE_ENV=test` guard required), truncating mutable tables (`audit_logs`, `idempotency_records`, `webhook_deliveries`, `webhook_events`, `settlement_items`, `settlements`, `refunds`, `transactions`) and re-applying deterministic seed records.
- **Parallel Test Isolation:** Playwright tests create their own isolated synthetic merchants/transactions via API fixtures and clean up only the resources they created (or use unique tenant/reference IDs per test).
