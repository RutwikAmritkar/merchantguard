# MerchantGuard — Master Plan & Roadmap (ParaBank Automation)

> **Active Branch:** `feat/parabank-automation-integration`  
> **Official AUT:** ParaBank by Parasoft (`https://parabank.parasoft.com/parabank/`)  
> **Note:** Earlier Phase 0/1 plans for a custom React/Express/PostgreSQL merchant portal are **superseded** by the Phase 2.1 migration to ParaBank.

---

## 1. Repository Structure

```text
merchantguard/
├── automation/
│   ├── config/          # Typed env validation, URL normalization, constants
│   ├── fixtures/        # Native Playwright test.extend fixtures & isolated customer provisioning
│   ├── pages/           # Typed ParaBank Page Objects
│   ├── components/      # Reusable ParaBank UI components (AccountServices, AccountTable, Header)
│   ├── api/             # APIRequestContext clients & Zod runtime schemas
│   ├── workflows/       # Multi-step banking workflows
│   ├── test-data/       # Faker.js synthetic customer & payee factories
│   ├── lifecycle/       # ResourceRegistry & cleanup reporting
│   ├── assertions/      # Independent banking & API assertions
│   ├── utils/           # Integer-cents financial math & sensitive-data masking
│   └── tests/           # setup/, framework/, ui/, api/, hybrid/
├── docs/                # Architecture, API contracts, audits, guides
├── .env.example
├── eslint.config.mjs
├── package.json
├── playwright.config.ts
├── tsconfig.automation.json
├── README.md
├── plan.md
└── progress.md
```

---

## 2. Roadmap

| Phase | Scope | Status |
| :--- | :--- | :--- |
| **Phase 0–1** | Initial custom fintech sandbox attempt (superseded) | Superseded |
| **Phase 2 / 2.1** | Playwright + TypeScript foundation & ParaBank migration | Complete & verified |
| **Phase 2.2** | Independent technical audit & Phase 3 readiness gate | Complete (`CONDITIONAL GO`) |
| **Phase 3 (Current)** | Pre-Phase 3 remediation + comprehensive ParaBank UI regression & E2E journeys | In Progress |
| **Phase 4–7** | Comprehensive API regression, RBAC/negative edge cases, visual/a11y, GitHub Actions CI | Planned |
