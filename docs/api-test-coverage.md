# MerchantGuard — Phase 4 API Test Coverage & Traceability

| Scenario ID | Module | Endpoint(s) | Priority | Status |
| :--- | :--- | :--- | :---: | :--- |
| `API-SMOKE-01..03` | Auth / Accounts | `GET login/{u}/{p}`, `GET customers/{id}/accounts` | P0 | Implemented & verified |
| `API-AUTH-001..005` | Authentication & Customer | `GET login/{u}/{p}`, `GET customers/{id}` | P0/P1 | Implemented & verified |
| `API-ACC-001..008` | Accounts | `GET customers/{id}/accounts`, `GET accounts/{id}`, `POST createAccount` | P0/P1 | Implemented & verified |
| `API-TRF-001..008` | Fund Transfers | `POST transfer`, `GET accounts/{id}`, `GET accounts/{id}/transactions` | P0/P1 | Implemented & verified |
| `API-BILL-001..006` | Bill Payments | `POST billpay`, `GET accounts/{id}`, `GET accounts/{id}/transactions` | P0/P1 | Implemented & verified |
| `API-TXN-001..007` | Transaction Search | `GET accounts/{id}/transactions`, `GET transactions/{id}`, `.../amount/{a}`, `.../onDate/{d}`, `.../fromDate/{f}/toDate/{t}` | P1 | Implemented & verified |
| `API-PROF-001..003` | Customer Profile | `POST customers/update/{id}`, `GET customers/{id}` | P1 | Implemented & verified |
| `API-LOAN-001..004` | Loan Requests | `POST requestLoan` | P1 | Implemented & verified |
| `API-E2E-001..003` | API Business Journeys | Multi-endpoint account, transfer & bill-pay reconciliation | P0 | Implemented & verified |

**Verified In-Scope Endpoint Coverage:** 13 / 13 in-scope ParaBank REST endpoints (`100%` of discovered in-scope non-admin endpoints) exercised and verified live.
