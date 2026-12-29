# MerchantGuard — Phase 2.1 ParaBank Handover

## 1. Official Application Under Test
- **AUT:** ParaBank by Parasoft (`https://parabank.parasoft.com/parabank/`)
- **REST API:** `https://parabank.parasoft.com/parabank/services/bank/`
- **Migration Audit:** [docs/parabank-migration-audit.md](file:///c:/Users/BuzzPanda/OneDrive/Desktop/merchantguard/docs/parabank-migration-audit.md)
- **Discovered API Contracts:** [docs/api-contracts.md](file:///c:/Users/BuzzPanda/OneDrive/Desktop/merchantguard/docs/api-contracts.md)

## 2. Implemented Framework Modules
- **Config:** `automation/config/{constants,environment,execution-config}.ts`, `playwright.config.ts`, `tsconfig.automation.json`, `.env.example`.
- **Page Objects & Components:** `LoginPage`, `RegistrationPage`, `AccountsOverviewPage`, `OpenAccountPage`, `TransferFundsPage`, `AccountServicesComponent`, `HeaderComponent`, `AccountTableComponent`.
- **API & Validation:** `AuthenticationApiClient`, `CustomerApiClient`, `AccountApiClient`, `TransactionApiClient`, `TransferApiClient`, `BillPaymentApiClient`, `LoanApiClient`, Zod schemas in `automation/api/schemas/index.ts`.
- **Data, Lifecycle & Finance:** `CustomerDataFactory`, `BillPayDataFactory`, `ResourceRegistry`, `automation/utils/financial.ts` (integer-cents math), `automation/utils/logger.ts` (secret masking).
- **Workflows & Fixtures:** `BankingWorkflow`, `test.extend<ParaBankFixtures>` with `registeredCustomer` isolated per test and dedicated `api` context scoped to `API_BASE_URL`.

## 3. Verified Execution Commands (Windows PowerShell)
- `npm.cmd run typecheck:automation`
- `npm.cmd run lint:automation`
- `npm.cmd run test:framework`
- `npm.cmd run test:api`
- `npm.cmd run test:ui`
- `npm.cmd run test:hybrid`
- `npm.cmd run test:smoke`
- `npm.cmd run test:headed`
- `npm.cmd run report:html`
