# MerchantGuard — Controlled UI-Only vs Hybrid Execution Comparison

> **Note:** Measured from single observed runs on `2026-12-26` against the shared public ParaBank demo (`parabank.parasoft.com`). Network latency on a shared public demo varies; these numbers are recorded observations, not synthetic SLA benchmarks.

| Approach | Scenario | Observed Duration | Scope |
| :--- | :--- | :---: | :--- |
| **UI-Only** (`TRF-001/002/003`) | Register -> Login -> Open Savings via UI -> Transfer `$50.00` via UI -> Overview verify | **11.3s** | Single-layer UI balance check |
| **Hybrid** (`HYB-TRF-001/003`) | Register -> API create Savings + API initial balances -> UI Transfer `$35.00` -> UI + API 3-way reconciliation + API txn check | **11.1s** (headless) / **12.0s** (2-worker) | **Three-way** reconciliation (Expected == UI == API) + API txn verification |

## Conclusion
- Hybrid execution achieved **nearly identical wall-clock duration** (~11.1s vs 11.3s) while performing **significantly stronger verification** (three-way UI + API + independent oracle reconciliation and transaction history verification) by eliminating UI navigation for Savings account setup and initial balance retrieval.
