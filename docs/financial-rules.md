# MerchantGuard — Financial Business Rules

> **Disclaimer:** All rules below are **synthetic application requirements** for the MerchantGuard testing sandbox. They do not represent real payment processor, card network, or employer rules.

---

## 1. Currency & Monetary Precision

- **Supported Currencies (Phase 1+):** `USD`, `EUR`, `GBP` (ISO 4217 uppercase 3-letter codes). Default: `USD`.
- **Representation:** All monetary values are stored, transmitted in API payloads, and calculated in **integer minor units** (e.g., cents for `USD`/`EUR`, pence for `GBP`) using PostgreSQL `BIGINT` and TypeScript `number` (safe integer up to `Number.MAX_SAFE_INTEGER`) or `bigint`.
- **Zero Floating-Point Policy:** Floating-point arithmetic (`float`, `double`, `Number` division before rounding) MUST NOT be used for financial calculations, fee computation, refund validation, or settlement aggregation.
- **Display Formatting:** Formatting to major units (e.g., `10050` → `$100.50`) occurs strictly at the UI presentation layer.

---

## 2. Transaction Limits & Validation

- **Minimum Transaction Amount:** `100` minor units (`$1.00` / `€1.00` / `£1.00`).
- **Maximum Transaction Amount:** `100_000_000` minor units (`$1,000,000.00`).
- **Validation:** Amounts `<= 0`, `< 100`, `> 100_000_000`, or non-integer values are rejected with `400 Bad Request` (`VALIDATION_ERROR`).
- **Merchant Eligibility:** Only merchants in `APPROVED` status can initiate transactions.

---

## 3. Refund Rules & Limits

- **Eligible Transaction States:** Only `SUCCEEDED` or `PARTIALLY_REFUNDED` transactions can be refunded.
- **Minimum Refund Amount:** `1` minor unit (`$0.01`).
- **Cumulative Refund Guard:**
  $$\text{cumulative\_refunded} + \text{requested\_refund} \le \text{original\_transaction\_amount}$$
  If exceeded, the API MUST reject the request with `422 Unprocessable Entity` (`REFUND_LIMIT_EXCEEDED`).
- **Concurrency Safety:** Refund creation executes inside a PostgreSQL transaction locking the parent transaction row (`SELECT ... FOR UPDATE`) to prevent parallel race conditions from exceeding the transaction amount.
- **Refund Currency:** Must match the parent transaction's currency.

---

## 4. Idempotency & Duplicate Prevention

- **Header:** Mutating financial endpoints (`POST /api/v1/transactions`, `POST /api/v1/refunds`) support `Idempotency-Key` (string, 1–128 chars, recommended UUIDv4).
- **Behavior:**
  1. Key is scoped to `(merchant_id, endpoint, idempotency_key)`.
  2. **First request:** Executes normally, stores `request_hash` (SHA-256 of canonical request body), `response_status`, and `response_body` in `idempotency_records`.
  3. **Exact replay** (same key + same `request_hash`): Returns the stored `response_status` and `response_body` with header `X-Idempotency-Replayed: true` without creating a duplicate financial record.
  4. **Key conflict** (same key + different `request_hash`): Rejected with `409 Conflict` (`IDEMPOTENCY_KEY_CONFLICT`).
  5. **Retention:** Idempotency records remain valid for at least 24 hours in the local sandbox.

---

## 5. Settlement Calculation & Rounding Policy

### 5.1 Synthetic Fee Schedule
- **Percentage Fee:** `290` basis points (`2.90%`) of gross settled transaction volume.
- **Fixed Per-Transaction Fee:** `30` minor units (`$0.30`) per `SUCCEEDED` / `PARTIALLY_REFUNDED` / `REFUNDED` transaction included in the settlement window.
- *(Note: Refunded transactions still incur the original processing fee in this synthetic model, and refund amounts are deducted as `refund_adjustments_minor`.)*

### 5.2 Deterministic Integer Rounding Policy
- **Policy:** **Half-Up Integer Rounding** on basis-point multiplication:
  $$\text{percentage\_fee} = \left\lfloor \frac{\text{gross\_amount\_minor} \times 290 + 5000}{10000} \right\rfloor$$
  *(Using integer division; no floats involved.)*
- **Total Processing Fee:**
  $$\text{processing\_fee\_minor} = \text{percentage\_fee} + (30 \times \text{transaction\_count})$$
- **Net Settlement Amount:**
  $$\text{net\_amount\_minor} = \text{gross\_amount\_minor} - \text{processing\_fee\_minor} - \text{refund\_adjustments\_minor}$$

### 5.3 Deterministic Worked Examples

#### Example A — Single Successful Transaction, No Refunds
- Transaction: `10000` minor units (`$100.00`), `count = 1`
- `percentage_fee = floor((10000 * 290 + 5000) / 10000) = floor(2905000 / 10000) = 290` (`$2.90`)
- `fixed_fee = 30 * 1 = 30` (`$0.30`)
- `processing_fee_minor = 290 + 30 = 320` (`$3.20`)
- `refund_adjustments_minor = 0`
- **`net_amount_minor = 10000 - 320 - 0 = 9680` (`$96.80`)**

#### Example B — Rounding Boundary Case + Partial Refund
- Transactions: `105` (`$1.05`) and `250` (`$2.50`) → `gross_amount_minor = 355`, `count = 2`
- `percentage_fee = floor((355 * 290 + 5000) / 10000) = floor((102950 + 5000) / 10000) = floor(107950 / 10000) = 10` (`$0.10`)
  - *(Note: `355 * 0.029 = 10.295` → rounds half-up to `10`.)*
- `fixed_fee = 30 * 2 = 60` (`$0.60`)
- `processing_fee_minor = 10 + 60 = 70` (`$0.70`)
- Partial refund in window: `100` (`$1.00`) → `refund_adjustments_minor = 100`
- **`net_amount_minor = 355 - 70 - 100 = 185` (`$1.85`)**

#### Example C — Half-Up Tie (`0.5` minor unit)
- Transaction: `1050` (`$10.50`)? `1050 * 290 = 304500` → `30.45`. Let's use `500` (`$5.00`)? `500 * 290 = 145000` → `14.50`!
- `percentage_fee = floor((500 * 290 + 5000) / 10000) = floor(150000 / 10000) = 15` (`$0.15`, exact `.5` rounds up to `15`).
- `fixed_fee = 30 * 1 = 30`
- `processing_fee_minor = 45`
- **`net_amount_minor = 500 - 45 = 455` (`$4.55`)**

---

## 6. Time Zones & Date Range Boundaries

- **Storage:** All timestamps are stored in PostgreSQL as `TIMESTAMPTZ` in **UTC**.
- **API Date Filters:** `from` and `to` query parameters accept ISO-8601 UTC timestamps (e.g., `2026-01-01T00:00:00.000Z`) or `YYYY-MM-DD` dates:
  - `from` is **inclusive** (`created_at >= from_start_of_day_utc`).
  - `to` is **inclusive of the end of that UTC day** when a date-only string is supplied (`created_at <= to_end_of_day_utc`, i.e., `23:59:59.999Z`), or exact inclusive timestamp when full ISO-8601 is supplied.
- **Dashboard Consistency:** All dashboard totals MUST be computed directly via SQL aggregation over stored `transactions`, `refunds`, and `settlements` for the requested `merchant_id` and UTC window.
