# MerchantGuard — Known Issues, Deviations & Deferred Scope

## 1. Phase 0 -> Phase 1 Refinements
- **Authentication Transport:** Phase 0 `api-contract.yaml` listed `bearerAuth` JWT, while Phase 1 uses server-managed PostgreSQL sessions (`sessions` table) with `httpOnly`, `SameSite=Lax` cookies (`mg_session`), while still accepting `Authorization: Bearer <session_token>` for API testing convenience.
- **Currency Support:** Added `INR` alongside `USD`, `EUR`, and `GBP` (defaulting seeded merchants to `INR` in integer minor units).

## 2. Environment & Runtime Notes
- **Docker Runtime:** Docker Desktop / Docker CLI is not installed on the current Windows host, so `docker-compose.yml` and `Dockerfile`s were authored and reviewed, but live container execution was not run on this machine. Local runtime verification uses native Node.js `v24.19.0` and PostgreSQL `18.4`.
- **PowerShell `npm.ps1` Policy:** On Windows PowerShell with restricted script execution policy, `npm.cmd` is used instead of `npm`.

## 3. Deferred Scope (Out of Phase 1)
- Invoices and Disputes modules (P2, deferred until Phase 2+ core Playwright suites are established).
- Full Playwright automation suite (`automation/`), Page Objects, Allure reporting, and GitHub Actions sharded E2E pipeline (Phase 2).
- Post-settlement refunds are explicitly rejected (`409 TRANSACTION_ALREADY_SETTLED`) rather than silently producing negative settlement adjustments.
