# MerchantGuard — CI/CD Architecture

## Layered Pipeline Architecture

```mermaid
flowchart LR
    A["1. Checkout & Node Setup (.nvmrc)"] --> B["2. npm ci & Cache"]
    B --> C["3. Quality Gates (tsc, eslint, prettier, audit)"]
    C --> D["4. Offline Framework Tests (8 tests)"]
    D --> E["5. Test Discovery (--list)"]
    E --> F["6. Selected Execution (HAR / Live / Matrix / Shards)"]
    F --> G["7. Blob Merge / HTML / Allure Reports"]
    G --> H["8. Sanitized Artifact Upload & Step Summary"]
```

## Implemented Workflows (`.github/workflows/`)
- `pr-validation.yml`: Pull requests & `main` pushes — deterministic quality gates, offline framework tests, test discovery, `npm audit --omit=dev`, and controlled HAR browser checks (`contents: read`).
- `integration-tests.yml`: `workflow_dispatch` with allowlisted `suite` and `workers` (`1`/`2`), `concurrency` (`cancel-in-progress: false` to protect live financial operations).
- `cross-browser.yml`: `workflow_dispatch` matrix across `chromium`, `firefox`, `webkit` with `max-parallel: 1` and `fail-fast: false`.
- `distributed-tests.yml`: `workflow_dispatch` 2-shard `framework` execution with `PW_BLOB=true` + `merge-reports` HTML aggregation job.
- `docker-validation.yml`: `workflow_dispatch` / PR on `Dockerfile` building `mcr.microsoft.com/playwright:v1.66.1-noble` and verifying container exit code & artifacts.
