# MerchantGuard — Phase 5 Hybrid Test Coverage & Traceability

| Scenario ID | Module | Hybrid Pattern | File | Status |
| :--- | :--- | :--- | :--- | :--- |
| `HYB-SMOKE-01` | Onboarding | UI register -> API verify | `hybrid/smoke.spec.ts` | Implemented & verified |
| `HYB-AUTH-001` | Auth | UI login -> API identity | `hybrid/authentication/auth-hybrid.spec.ts` | Implemented & verified |
| `HYB-AUTH-002` | Session / storageState | Capture `storageState` -> fresh `BrowserContext` | `hybrid/authentication/auth-hybrid.spec.ts` | Implemented & verified |
| `HYB-AUTH-003` | Context Isolation | 2 owned customers in separate contexts | `hybrid/authentication/auth-hybrid.spec.ts` | Implemented & verified |
| `HYB-AUTH-004` | Session Invalidation | UI logout -> blocked protected route | `hybrid/authentication/auth-hybrid.spec.ts` | Implemented & verified |
| `HYB-ACC-001` | Accounts | API create CHECKING -> UI verify | `hybrid/accounts/accounts-hybrid.spec.ts` | Implemented & verified |
| `HYB-ACC-002..004` | Accounts | UI create SAVINGS -> API funding conservation | `hybrid/accounts/accounts-hybrid.spec.ts` | Implemented & verified |
| `HYB-TRF-001/003` | Transfers | API pair -> UI transfer -> 3-way reconciliation + API txns | `hybrid/transfers/transfers-hybrid.spec.ts` | Implemented & verified (incl. headed) |
| `HYB-TRF-002/004` | Transfers | API decimal transfer -> UI + 3-way reconciliation | `hybrid/transfers/transfers-hybrid.spec.ts` | Implemented & verified |
| `HYB-TRF-006` | Transfers | UI transfer -> fresh `BrowserContext` persistence | `hybrid/transfers/transfers-hybrid.spec.ts` | Implemented & verified |
| `HYB-BILL-001/003` | Bill Pay | UI bill pay -> 3-way reconciliation + API txn | `hybrid/payments/billpay-hybrid.spec.ts` | Implemented & verified |
| `HYB-BILL-002` | Bill Pay | API bill pay -> UI Account Details | `hybrid/payments/billpay-hybrid.spec.ts` | Implemented & verified |
| `HYB-TXN-001/003` | Transactions | API bill pay -> UI Find Transactions | `hybrid/transactions/transactions-hybrid.spec.ts` | Implemented & verified |
| `HYB-PROF-001` | Profile | UI update -> API verify | `hybrid/profile/profile-loans-hybrid.spec.ts` | `test.fixme` (ParaBank `updateprofile.htm` UI->API persistence defect) |
| `HYB-PROF-002/003` | Profile | API update -> UI + fresh `BrowserContext` | `hybrid/profile/profile-loans-hybrid.spec.ts` | Implemented & verified |
| `HYB-LOAN-001` | Loans | UI loan request -> API account check | `hybrid/profile/profile-loans-hybrid.spec.ts` | Implemented & verified |
| `HYB-E2E-001..003` | Hybrid E2E | Onboarding, Transfer, and Bill Pay cross-layer journeys | `hybrid/journeys/hybrid-journeys.spec.ts` | Implemented & verified |
