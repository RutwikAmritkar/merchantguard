# MerchantGuard — Phase 4 Handover

## 1. Executive Summary
- **Status:** Phase 4 complete and verified live against ParaBank (`24/24` API project tests + `6/6` offline framework tests passing).
- **Capabilities Added:** `BaseApiClient` duration tracking & plain-text negotiation (`expectPlainText`), URL credential redaction (`redactUrlCredentials`), `CustomerApiClient.updateProfile`, `TransactionApiClient` (`getById`, `findByAmount`, `findByDate`, `findByDateRange`), `formatParaBankDate`, and 20 new API regression & cross-endpoint journey tests.
- **Phase 5 Readiness:** **GO** — API, UI, and offline layers are stable, formatted, linted, and typechecked.

## 2. Verified PowerShell Commands
- `npm.cmd run test:framework` — 6 offline framework & schema tests
- `npm.cmd run test:api` — `api-setup` + all 23 API tests (1 worker)
- `npx.cmd playwright test --project=api --grep "@smoke" --workers=2` — API smoke in 2 workers
- `npx.cmd playwright test --project=api --grep "@transfer" --workers=1` — Transfer API tests
- `npx.cmd playwright test --project=api --grep "@api-e2e" --workers=1` — API-only banking journeys
- `npm.cmd run report:html` — Open Playwright HTML report
