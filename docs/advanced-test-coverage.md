# MerchantGuard — Phase 6 Advanced Test Coverage & Traceability

| Category | Scenarios | Project | Classification | Status |
| :--- | :--- | :--- | :--- | :--- |
| Network Interception | `NET-001/002`, `NET-005/006` (2) | `advanced-network` | Live | Implemented & verified |
| API & HTTP Mocking | `MOCK-001..005` (5) | `advanced-network` | Mocked | Implemented & verified |
| Fault Simulation | `RES-001`, `RES-003..005` (4) | `advanced-network` | Controlled | Implemented & verified |
| HAR Record & Replay | `HAR-001/002` (1) | `advanced-network` | Controlled | Implemented & verified |
| Visual Regression | `VIS-001..006` (6) | `visual` | Live / Mocked (`VIS-003`) | Implemented & verified |
| Accessibility (`@axe-core/playwright`) | `A11Y-001..005` (5) | `accessibility` | Live | Implemented & verified |
| Responsive & Emulation | `RESP-001..004` (4) | `responsive` | Live | Implemented & verified |

**Total Phase 6 Advanced Definitions:** **27** tests across 7 files (`12` `advanced-network` + `6` `visual` + `5` `accessibility` + `4` `responsive`), plus `1` new offline HAR/mock test in `framework-utilities.spec.ts` (8 total offline tests).
