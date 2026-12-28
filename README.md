# MerchantGuard Automation

> **Playwright + TypeScript Banking Automation Framework** targeting **ParaBank by Parasoft** (`https://parabank.parasoft.com/parabank/`).

MerchantGuard is an independent SDET portfolio framework built around **native Playwright Test**, **strict TypeScript**, **`APIRequestContext` + Zod runtime contract validation**, **isolated synthetic test data**, **integer-cents financial reconciliation**, and **deterministic failure intelligence**. It complements my Java/Selenium/Cucumber/TestNG/REST Assured project ([ShopFlow](https://github.com/RutwikAmritkar/shopflow-automation)).

> **Disclaimer:** ParaBank is a public banking demonstration application provided by Parasoft. MerchantGuard is an independent test automation framework—it is not affiliated with Parasoft, is not a production banking platform, and uses only synthetic test data.

---

## Key Capabilities

- **Banking UI Automation (10 Page Objects, 3 Components):** Synthetic customer registration, login/logout, account overview, Checking & Savings account creation, account details, fund transfers, bill payments, transaction search, profile updates, loan requests, and end-to-end journeys.
- **REST API & Contract Validation (7 Typed Clients):** Native Playwright `APIRequestContext` clients with **Zod** runtime schema validation for JSON/XML payloads, HTTP status checks, and negative boundary testing.
- **Hybrid UI + API Architecture:** `AuthStateManager` (`storageState` isolation), API-assisted setup, UI execution, and cross-layer 3-way financial reconciliation (`CrossLayerAssertions`).
- **Financial Correctness:** Exact integer minor-unit (cents) arithmetic (`automation/utils/financial.ts`), source debit, destination credit, and combined balance conservation checks.
- **Advanced Playwright Capabilities:** `page.route()` network interception, deterministic API mocking, network fault simulation (preserving backend balances on aborted mutations), sanitized HAR replay, visual regression snapshots, `@axe-core/playwright` accessibility scans, and responsive viewport emulation.
- **Reliability & Failure Intelligence:** Native Playwright `ReliabilityReporter`, 9-category deterministic failure classifier with explicit precedence, SHA-256 normalized failure fingerprinting, recursive secret/cookie sanitization, versioned history store with shard aggregation, flakiness analytics, advisory quarantine recommendations, 5-state Release Confidence Gate, and XSS-safe static HTML dashboard.
- **CI/CD & Containerization:** 5 GitHub Actions workflows (PR validation, integration, cross-browser, 2-shard Blob/reliability merge, Docker validation) and Playwright-pinned `Dockerfile`.

---

## Architecture Overview

```mermaid
flowchart LR
    PW["Playwright Test Runner"] --> PRJ["Projects: ui / api / hybrid / advanced / framework"]
    PRJ --> FIX["Native Fixtures (test / auth / api / advanced)"]
    FIX --> POM["Page Objects & Components"]
    FIX --> API["Typed API Clients + Zod Schemas"]
    FIX --> FIN["Integer-Cents Financial Assertions"]
    POM & API --> AUT["ParaBank Demo App"]
    PW --> REP["ReliabilityReporter"]
    REP --> CLF["Classifier + Fingerprinter + Sanitizer"]
    CLF --> HIST["History Store + Release Gate + HTML Dashboard"]
```

---

## Repository Structure

```text
merchantguard/
├── .github/workflows/       # PR validation, integration, cross-browser, sharding, Docker CI
├── automation/
│   ├── accessibility/       # @axe-core/playwright scanner wrapper
│   ├── api/                 # BaseApiClient, 7 ParaBank clients, Zod schemas
│   ├── assertions/          # Cross-layer financial & balance conservation assertions
│   ├── auth/                # AuthStateManager (storageState isolation)
│   ├── components/          # Header, AccountServices, AccountTable components
│   ├── config/              # Zod-validated environment & execution config
│   ├── diagnostics/         # Bounded diagnostics & ambiguous financial mutation detection
│   ├── fixtures/            # Native test.extend fixtures (test, auth, api, advanced)
│   ├── lifecycle/           # Priority-ordered ResourceRegistry cleanup
│   ├── network/             # RouteRegistry, NetworkMonitor, HAR sanitizer
│   ├── pages/               # 10 ParaBank Page Objects
│   ├── reporting/           # ReliabilityReporter, classifier, fingerprints, history, gate, dashboard
│   ├── test-data/           # Collision-resistant synthetic customer & payee factories
│   ├── tests/               # ui/, api/, hybrid/, advanced/, framework/, controlled/, setup/
│   ├── utils/               # Integer-cents financial math & secret-redacting logger
│   └── workflows/           # Reusable multi-page UI journeys
├── docs/                    # Architecture, coverage matrices, audits, interview & resume guides
├── scripts/reliability/     # Reliability report, dashboard, shard merge & diagnostic lab CLIs
├── Dockerfile               # mcr.microsoft.com/playwright:v1.66.1-noble
├── playwright.config.ts     # Multi-project Playwright configuration
└── package.json             # npm scripts & strict TypeScript/ESLint/Prettier toolchain
```

---

## Test Inventory Summary

- **110 unique test definitions** across UI (`26`), `api-setup` (`1`), API (`23`), Hybrid (`19`), Advanced Network/Mocking/Resilience/HAR (`12`), Visual (`6`), Accessibility (`5`), Responsive (`4`), and Offline Framework/Reliability (`14`).
- Including `firefox` and `webkit` cross-browser mirrors of the `26` UI specs brings total Playwright project entries to **162**, plus **2** isolated diagnostic lab demonstrations gated behind `PW_DIAGNOSTIC_LAB=true`.

---

## Quick Start (Windows PowerShell)

**Prerequisites:** Node.js `v24.x` (`.nvmrc`), npm `11+`.

```powershell
npm.cmd ci
npx.cmd playwright install chromium
Copy-Item .env.example .env

# Static quality gates & offline suite
npm.cmd run quality:check
npm.cmd run test:framework
```

*(On Linux/macOS, use `npm` and `npx` instead of `npm.cmd` and `npx.cmd`.)*

---

## Execution Commands

| Category | Command | Notes |
| --- | --- | --- |
| Quality Gates | `npm.cmd run quality:check` | TypeScript strict check, ESLint, Prettier |
| Offline Framework | `npm.cmd run test:framework` | 14 deterministic unit/reliability tests (no network) |
| UI Smoke | `npm.cmd run test:ui:smoke` | Core ParaBank UI flows (Chromium) |
| API Smoke | `npm.cmd run test:api:smoke` | `api-setup` + REST contract smoke |
| Hybrid Smoke | `npm.cmd run test:hybrid:smoke` | Cross-layer UI + API smoke |
| Advanced Smoke | `npm.cmd run test:advanced:smoke` | Interception, mocking, fault simulation, a11y, responsive |
| Cross-Browser | `npm.cmd run test:cross-browser` | Chromium, Firefox, WebKit representative check |
| Headed UI | `npm.cmd run test:headed` | Visible Chromium browser execution |
| Reliability Report | `npm.cmd run report:reliability` | Generates `artifacts/dashboard/index.html` & Markdown summary |
| Allure Report | `npm.cmd run report:allure:generate` / `report:allure:open` | Generates & opens static Allure HTML report (`report:allure` serves directly) |
| Controlled Lab | `npm.cmd run test:diagnostics` | Isolated retry-recovery & failure classification demo |
| Docker Build/Run | `npm.cmd run docker:build` / `docker:test` | Requires Docker daemon |

---

## Known Limitations

- **Public Demo Dependency:** ParaBank is an external shared demo site; occasional latency spikes or database resets by Parasoft can affect live runs.
- **Customer Provisioning:** ParaBank has no public REST endpoint for customer registration; `api-setup` registers a fresh synthetic customer via UI once per API run.
- **Hosted CI & Docker:** GitHub Actions workflows and `Dockerfile` are configured and locally validated; hosted CI runs and Docker runtime execution await repository push and a Docker host.

---

## Documentation Index

- **Architecture & Contracts:** [Architecture](docs/architecture.md) · [Reliability Architecture](docs/reliability-architecture.md) · [CI/CD Architecture](docs/ci-cd-architecture.md) · [API Contracts](docs/api-contracts.md) · [Financial Rules](docs/financial-rules.md)
- **Guides & Playbooks:** [Browser Execution](docs/browser-execution-guide.md) · [Docker Execution](docs/docker-execution-guide.md) · [Diagnostic Playbook](docs/diagnostic-playbook.md) · [Known Issues](docs/known-issues.md)
- **Audits & Evidence:** [Phase 9 Baseline Audit](docs/audits/phase-9-baseline-assessment.md) · [Fresh-Clone Verification](docs/audits/fresh-clone-verification.md) · [Final Handover](docs/final-handover.md)
- **Career & Portfolio:** [Interview Guide](docs/interview-guide.md) · [Practical Exercises](docs/interview-practical-exercises.md) · [Resume Evidence](docs/resume-evidence.md) · [Project Demo Guide](docs/project-demo-guide.md) · [ShopFlow Comparison](docs/framework-comparison.md)

---

## License & Author

- **License:** [MIT](LICENSE)
- **Author:** **Rutwik Amritkar** — SDET / Automation Engineer
