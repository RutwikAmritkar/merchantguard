# Changelog

All notable changes to **MerchantGuard Automation** are documented in this file.

## [1.0.0-rc.1] — 2026-12-27

### Added
- **Phase 2.1–3 (Banking UI Automation):** 10 Page Objects, 3 reusable components, synthetic customer provisioning, and 26 UI test definitions covering authentication, account overview/creation, fund transfers, bill pay, transaction search, profile updates, loans, and E2E journeys.
- **Phase 4 (REST API & Contract Validation):** 7 typed API clients over `APIRequestContext`, Zod runtime response schemas, and 23 API test definitions (`api` project + `api-setup`).
- **Phase 5 (Hybrid UI/API & Auth Isolation):** `AuthStateManager` (`storageState` reuse), `CrossLayerAssertions`, `ResourceRegistry`, and 19 hybrid UI/API tests.
- **Phase 6 (Advanced Playwright Capabilities):** Network interception, API mocking, fault simulation, HAR sanitization & replay (`12` tests), visual regression (`6` tests), `@axe-core/playwright` accessibility scans (`5` tests), and responsive viewport tests (`4` tests).
- **Phase 7 (CI/CD, Docker & Distributed Execution):** 5 GitHub Actions workflows, `Dockerfile` (`mcr.microsoft.com/playwright:v1.66.1-noble`), cross-browser `firefox` & `webkit` projects, and Blob Reporter sharding/merging.
- **Phase 8 (Reliability & Failure Intelligence):** Native `ReliabilityReporter`, 9-category deterministic failure classifier, SHA-256 normalized failure fingerprinting, recursive secret sanitizer, versioned JSON history store with corrupt-file quarantine & shard merging, flakiness analyzer, advisory quarantine engine, 5-state Release Confidence Gate, static XSS-safe HTML dashboard, and 6 offline reliability unit tests (`14` total offline framework tests).
- **Phase 9 (Final Audit & Portfolio Readiness):** Independent technical/security audit, OSS repository files (`LICENSE`, `SECURITY.md`, `CONTRIBUTING.md`, `CHANGELOG.md`), fresh-clone verification, interview guide, practical exercises, resume evidence, and ShopFlow comparison.
