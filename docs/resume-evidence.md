# MerchantGuard — Resume, LinkedIn & Portfolio Evidence

> **All claims below are strictly backed by verified files and execution outputs in this repository.**

---

## 1. Concise Project Descriptions

- **GitHub Repository Description:**  
  `Playwright & TypeScript banking automation framework targeting ParaBank—featuring POM, APIRequestContext + Zod contracts, hybrid UI/API reconciliation, network mocking, axe-core a11y, GitHub Actions sharding & custom reliability analytics.`
- **LinkedIn Project Description:**  
  `Built MerchantGuard Automation, an independent Playwright + TypeScript test automation framework targeting the ParaBank banking demo application. Designed native Playwright test.extend fixtures, 10 Page Objects, 7 typed API clients with Zod runtime schema validation, hybrid UI/API 3-way financial reconciliation in integer cents, route-based network mocking and fault simulation, @axe-core/playwright accessibility scans, 2-shard GitHub Actions CI workflows, and a custom Playwright ReliabilityReporter with deterministic failure classification, SHA-256 fingerprinting, history tracking, and an XSS-safe HTML dashboard.`

---

## 2. Three Defensible Resume Bullets

1. **Architected a Playwright + TypeScript banking automation framework** (`110` unique test definitions across UI, REST API, Hybrid, Network/Mocking, Visual, Accessibility, Responsive, and Offline suites) using composable `test.extend` fixtures, Page Object Model, and strict TypeScript (`0` ESLint/tsc/npm audit errors).
2. **Engineered API contract validation and hybrid financial reconciliation** using Playwright `APIRequestContext`, Zod runtime schemas, synthetic per-run customer isolation, and integer-cents arithmetic to verify source debit, destination credit, and balance conservation across UI and API layers.
3. **Built a native Playwright `ReliabilityReporter` and CI quality pipeline** featuring 9-category deterministic failure classification, normalized SHA-256 failure fingerprinting, secret/cookie sanitization, 2-shard Blob + reliability history merging, advisory quarantine recommendations, and a 5-state Release Confidence Gate.

---

## 3. Verified Evidence Matrix

| Capability | Implementation File(s) | Verification Command | Verified Outcome |
| --- | --- | --- | --- |
| Static Quality Gates | `tsconfig.automation.json`, `eslint.config.mjs` | `npm.cmd run quality:check` | **PASS** (0 errors) |
| Offline Framework & Reliability | `automation/tests/framework/*.spec.ts` | `npm.cmd run test:framework` | **14/14 PASS** |
| Banking UI Smoke | `automation/tests/ui/` | `npm.cmd run test:ui:smoke` | **6/6 PASS** |
| REST API Smoke | `automation/tests/api/` | `npm.cmd run test:api:smoke` | **4/4 PASS** |
| Hybrid UI + API Smoke | `automation/tests/hybrid/` | `npm.cmd run test:hybrid:smoke` | **4/5 PASS** (1 transient demo timeout; **1/1 PASS** on re-run) |
| Network, Mocking, A11y, Responsive | `automation/tests/advanced/` | `npm.cmd run test:advanced:smoke` | **5/5 PASS** |
| Cross-Browser (Chromium/Firefox/WebKit) | `playwright.config.ts` | `npm.cmd run test:cross-browser` | **6/6 PASS** |
| Distributed 2-Shard Merge | `scripts/reliability/generate-reliability-report.mjs` | `--shard=1/2`, `--shard=2/2`, `--merge-shards` | **7/7 + 7/7 = 14/14 PASS** |
| Fresh-Clone Reproducibility | `.env.example`, `package-lock.json` | Isolated `%TEMP%` `npm ci` + `quality:check` + `test:framework` | **PASS** (`0` vulnerabilities) |

---

## 4. Claims Explicitly Avoided

- Do **not** claim production banking ownership, real payment processing, or Parasoft affiliation.
- Do **not** claim AI-powered self-healing (failure classification is deterministic and rule-based).
- Do **not** claim hosted GitHub Actions CI or Docker runtime execution until actually executed post-push / on a Docker host.
- Do **not** claim full WCAG compliance from automated `@axe-core/playwright` scans alone.
