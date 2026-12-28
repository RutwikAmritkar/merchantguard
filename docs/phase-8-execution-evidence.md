# Phase 8 Execution Evidence & Benchmarks

**Date:** 2026-12-27  
**Branch:** `feat/parabank-automation-integration`

---

## 1. Verified Execution Matrix

| Check / Suite | Command | Outcome | Observed Metrics |
| --- | --- | --- | --- |
| Static Quality Gate | `npm.cmd run quality:check` | **PASS** | `tsc --noEmit` (0 errors), `eslint` (0 errors, 0 warnings), `prettier --check` (all matched files formatted) |
| Offline Framework Suite | `npm.cmd run test:framework` | **PASS** | 14/14 passed (8 core utility tests + 6 Phase 8 reliability intelligence tests) |
| Live API Smoke Suite | `npm.cmd run test:api:smoke` | **PASS** | 4/4 passed (`api-setup` + 3 `api` smoke tests) in 19.8s |
| Distributed 2-Shard Merge | `playwright test --project=framework --shard=1/2` & `2/2` + `--merge-shards` | **PASS** | Shard 1: 7/7 (4.4s), Shard 2: 7/7 (4.3s), merged into `shard-demo-1-merged` (14/14 tests, Gate: `PASS`) |
| Controlled Diagnostic Lab | `npm.cmd run test:diagnostics` (`PW_DIAGNOSTIC_LAB=true`) | **VERIFIED** | `LAB-001` flaky (failed on retry 0 with `ECONNRESET`, passed on retry 1); `LAB-002` deterministic `FINANCIAL_ASSERTION` failure (`2500 !== 2400`) |
| Reliability CLI & Dashboard | `npm.cmd run report:reliability` | **PASS** | Generated `artifacts/dashboard/index.html` and `artifacts/summaries/latest.md` |

---

## 2. Reporter Overhead Observation

- Baseline `--project=framework` (8 tests, before Phase 8): `2.5s`.
- With `ReliabilityReporter` active across 14 offline tests (including Zod validation, SHA-256 fingerprinting, sanitization, history append, dashboard HTML write, and markdown summary write): single-worker run completed cleanly with sub-second reporter finalization overhead in `onEnd`.
- Diagnostic lab runs (`PW_DIAGNOSTIC_LAB=true`) automatically set `MG_SKIP_HISTORY=true` so controlled failure experiments do not pollute `artifacts/history/execution-history.json`.
