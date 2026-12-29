# MerchantGuard — Phase 3 Readiness Assessment & RTM

## 1. ParaBank Domain Traceability Matrix

| Module | Supported Functionality | Page Object / Component | API Client | Current Coverage | Status | Planned Phase |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Authentication | Login, invalid login, logout | `LoginPage`, `AccountServicesComponent` | `AuthenticationApiClient` | UI (2), API (2) | **Implemented and verified** | Phase 2.1 |
| Registration | Synthetic customer registration | `RegistrationPage` | — | UI (via fixture), Hybrid (1) | **Implemented and verified** | Phase 2.1 |
| Accounts | Overview, balances, open Checking/Savings | `AccountsOverviewPage`, `OpenAccountPage`, `AccountTableComponent` | `CustomerApiClient`, `AccountApiClient` | UI (2), API (1) | **Implemented and verified** (Checking & details in Phase 3) | Phase 2.1 / 3 |
| Fund Transfers | Transfer between owned accounts | `TransferFundsPage` | `TransferApiClient` | UI (1) | **Implemented and verified** (boundaries/history in Phase 3) | Phase 2.1 / 3 |
| Bill Pay | Payee bill payment | Missing | `BillPaymentApiClient` | None | **Missing (UI)** / **Unverified (API)** | Phase 3 |
| Find Transactions | Search by ID, amount, date | Missing | `TransactionApiClient` | None | **Missing (UI)** / **Unverified (API)** | Phase 3 |
| Update Profile | Update contact info | Missing | — | None | **Missing** | Phase 3 |
| Request Loan | Loan application & outcome | Missing | `LoanApiClient` | None | **Missing (UI)** / **Unverified (API)** | Phase 3 |

---

## 2. Phase 3 Readiness Gate Decision

### Decision: **CONDITIONAL GO**

- **Why not NO-GO:** All core technical prerequisites are verified live against ParaBank—TypeScript strict compilation passes, ESLint passes, 6/6 offline framework tests pass, 8/8 live ParaBank smoke tests pass (UI, API, Hybrid), headed Chromium passes, and 2-worker API execution passes.
- **Conditions Required Before Starting Phase 3:**
  1. Update `README.md` and `plan.md` so the repository accurately presents ParaBank rather than the abandoned custom fintech app (`F-01`).
  2. Update `package.json` `format:check` to cover `automation/**/*.ts` and run Prettier on the 7 unformatted `automation/` files (`F-02`, `F-03`).
  3. Delete unused `automation/components/data-table.component.ts` (`F-04`).
