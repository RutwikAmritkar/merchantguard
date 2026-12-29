# MerchantGuard — Phase 7 Execution Benchmarks

## 1. Parallel & Sharded Execution (`framework` Project — 8 Offline Tests)

| Mode | Workers / Shards | Tests | Passed | Duration | Notes |
| :--- | :---: | :---: | :---: | :---: | :--- |
| Sequential | `1` worker | 8 | 8 | **2.4s** | Baseline |
| Parallel | `2` workers | 8 | 8 | **2.5s** | ~0.1s worker spawn overhead on 8 sub-200ms offline tests |
| Shard 1/2 (`PW_BLOB=true`) | Shard `1/2`, `1` worker | 4 | 4 | **2.2s** | Generated `shard-1.zip` |
| Shard 2/2 (`PW_BLOB=true`) | Shard `2/2`, `1` worker | 4 | 4 | **1.9s** | Generated `shard-2.zip` |
| `merge-reports` | Consolidated HTML | 8 | 8 | <1s | Merged `shard-1.zip` + `shard-2.zip` cleanly |

## 2. Cross-Browser Smoke (`AUTH-004 | AUTH-005` — 6 Invocations)
- **Chromium (`161.0.8219.4`):** 2/2 PASS (`8.1s` + `3.9s`)
- **Firefox (`162.0.1`):** 2/2 PASS (`7.6s` + `4.9s`)
- **WebKit (`27.2`):** 2/2 PASS (`6.3s` + `5.6s`)
- **Total Cross-Browser Run:** **6/6 PASS in 46.6s**
