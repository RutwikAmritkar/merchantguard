# MerchantGuard — Practical Interview Coding Exercises

These 15 hands-on exercises use the actual MerchantGuard codebase so you can practice extending, debugging, and explaining every layer in live coding interviews.

---

## Exercises

1. **Add a Page Object Action** (`automation/pages/accounts-overview.page.ts`): Add a `getAccountRowCount(): Promise<number>` method delegating to `AccountTableComponent` without duplicating locators.
2. **Enforce Integer-Cents Financial Arithmetic** (`automation/utils/financial.ts`): Write a helper that verifies a transfer fee percentage (if introduced) rounds half-up in integer cents without floating-point drift.
3. **Add a Zod Contract Field** (`automation/api/schemas/index.ts`): Extend a ParaBank transaction schema with an optional `description` field and add a negative unit test in `automation/tests/framework/framework-utilities.spec.ts`.
4. **Create a Typed Test-Scoped Fixture** (`automation/fixtures/test.fixture.ts`): Add a fixture that provisions a synthetic customer and registers cleanup in `ResourceRegistry` at priority `10`.
5. **Write a Hybrid 3-Way Reconciliation Test** (`automation/tests/hybrid/`): Provision 2 accounts via API, execute a transfer via `TransferFundsPage`, and assert UI + API + mathematical conservation via `CrossLayerAssertions`.
6. **Prevent Duplicate History Ingestion** (`automation/reporting/history/history-store.ts`): Explain and test what happens when `appendExecutionToHistory()` receives an existing `executionId`.
7. **Add a Deterministic Failure Classification Rule** (`automation/reporting/classifiers/failure-classifier.ts`): Add a rule for `RATE_LIMITED` (`HTTP 429`) before `NETWORK_OR_TRANSIENT` and verify precedence in `reliability-intelligence.spec.ts`.
8. **Normalize a New Dynamic Token in Fingerprinting** (`automation/reporting/fingerprints/fingerprint.ts`): Normalize `JSESSIONID=<value>` or trace IDs so identical failures across runs share one `fp-...` hash.
9. **Sanitize a New Secret Pattern** (`automation/reporting/sanitizers/secret-sanitizer.ts`): Add redaction for `x-api-key: <value>` and verify it in `reliability-intelligence.spec.ts`.
10. **Diagnose a Timeout on Mutating POST** (`automation/diagnostics/diagnostic-collector.ts`): Trace why `detectAmbiguousFinancialMutation()` flags `POST /transfer` timeouts and explain why blind retries are unsafe.
11. **Mock an API Error in `advanced-network`** (`automation/tests/advanced/mocking/`): Use `page.route()` to return HTTP `500` for `services_proxy/bank/customers/*/accounts` and assert the UI error boundary.
12. **Abort a Transfer Mutation Safely** (`automation/tests/advanced/resilience/`): Abort a `transfer.htm` POST via `route.abort("failed")` and verify via API that backend balances remain unchanged.
13. **Debug a Broken Locator with Trace Viewer**: Run `npx.cmd playwright test --trace on` on a failing UI test and inspect the DOM snapshot, network waterfall, and console tab.
14. **Resolve a Parallel Data Collision**: Identify why shared `john/demo` accounts break under `WORKERS=2` and show how `TestDataFactory` + `api-setup` isolate each worker/run.
15. **Investigate a Failed Distributed Shard Merge** (`scripts/reliability/generate-reliability-report.mjs`): Simulate a missing shard JSON (`1 of 2`) and verify `ReleaseGate` returns `INCOMPLETE`.

---

## Reference Solutions (Key Patterns)

- **Ex 2 (Cents):** Multiply dollars by `100` using `Math.round()`, perform integer math, and format back with `(cents / 100).toFixed(2)`.
- **Ex 7 (Precedence):** Insert `{ ruleId: "ENV-002", ... }` in `RULES` before `NET-001` so `429` is never swallowed as a generic network error.
- **Ex 10 (Ambiguous Financial Mutation):** A timeout after `POST /transfer` means the server may have committed the debit/credit before the response arrived; retrying automatically risks double-charging.
- **Ex 15 (Missing Shard):** `mergeShardExecutions([shard1], "id", 2)` populates `missingShards: [2]` and `incompleteReason`, forcing `evaluateReleaseConfidence()` to return `"INCOMPLETE"`.
