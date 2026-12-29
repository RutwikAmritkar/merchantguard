# MerchantGuard Diagnostic Playbook

## 1. Failure Classification Precedence & Actions

`classifyFailure()` evaluates failures in strict deterministic order:

1. **`ENVIRONMENT_OUTAGE` (`ENV-001`)** — HTTP 502/503/504, `ECONNREFUSED`, `ENOTFOUND`, `Could not open JDBC Connection`.
   - **Action:** Check ParaBank demo availability (`https://parabank.parasoft.com/parabank/index.htm`). Do not quarantine tests. Release Gate returns `ENVIRONMENT_BLOCKED` when outages dominate.
2. **`TEST_DATA_OR_STATE` (`DATA-001`)** — Duplicate synthetic user, missing account, missing `storageState`.
   - **Action:** Verify `api-setup` / `TestDataFactory` uniqueness and `TEST_DATA_SEED`.
3. **`AUTH_OR_SESSION` (`AUTH-001`)** — HTTP 401/403, invalid credentials, expired `JSESSIONID`.
   - **Action:** Inspect `AuthStateManager` and ParaBank session expiry behavior.
4. **`CONTRACT_OR_SCHEMA` (`CONTRACT-001`)** — `ZodError`, malformed JSON/XML response.
   - **Action:** Compare actual ParaBank response against `automation/api/schemas/index.ts` and `docs/api-contracts.md`.
5. **`FINANCIAL_ASSERTION` (`FIN-001`)** — Balance/conservation/reconciliation mismatch or `ambiguousFinancialMutation: true`.
   - **Action:** If `ambiguousFinancialMutation` is true (timeout/5xx during mutating POST), **do not blindly retry**; inspect account ledger/transactions first to verify whether the debit/transfer persisted.
6. **`LOCATOR_OR_UI_CHANGE` (`UI-001`)** — Strict mode violation, `waiting for locator`, visibility assertion failure.
   - **Action:** Open Playwright Trace Viewer (`npx playwright show-trace ...`) and inspect DOM changes in the Page Object.
7. **`TIMEOUT_OR_LATENCY` (`TIME-001`)** — `status === "timedOut"`, `TimeoutError`.
   - **Action:** Inspect network timings in trace; check for public demo latency spikes.
8. **`NETWORK_OR_TRANSIENT` (`NET-001`)** — `ECONNRESET`, `ETIMEDOUT`, `net::ERR_`.
   - **Action:** Monitor retry recovery rate across runs.
9. **`UNKNOWN` (`UNK-000`)** — Fallback when no rule matches.

---

## 2. CLI Commands

| Command | Purpose |
| --- | --- |
| `npm.cmd run report:reliability` | Generate `artifacts/dashboard/index.html` and `artifacts/summaries/latest.md` |
| `npm.cmd run report:dashboard` | Regenerate static HTML dashboard from history store |
| `npm.cmd run history:validate` | Validate `artifacts/history/execution-history.json` with Zod |
| `npm.cmd run history:prune` | Enforce retention cap (`maxHistoryRuns = 100`) |
| `npm.cmd run test:diagnostics` | Run controlled diagnostic lab (`PW_DIAGNOSTIC_LAB=true`, isolated from smoke/regression) |
| `node scripts/reliability/generate-reliability-report.mjs --merge-shards artifacts/reliability <id>` | Merge distributed shard JSON records and detect missing shards |
