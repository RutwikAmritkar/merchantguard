# MerchantGuard — Docker Execution Guide

## 1. Image Details
- **Base Image:** `mcr.microsoft.com/playwright:v1.66.1-noble` (matches `@playwright/test` `1.66.1`).
- **Security:** Runs as non-root `pwuser`; `.dockerignore` excludes `.git`, `node_modules`, `.env`, `playwright/.auth/`, and raw reports.

## 2. Build & Run Commands
```powershell
docker build -t merchantguard-automation:local .
docker run --rm merchantguard-automation:local npm run test:framework
```

With persistent host report bind mounts (PowerShell):
```powershell
docker run --rm `
  -v "${PWD}/playwright-report:/app/playwright-report" `
  -v "${PWD}/test-results:/app/test-results" `
  merchantguard-automation:local npm run test:framework
```
*(Note: Docker CLI is not installed on the local Windows audit host; live container build/run is wired in `.github/workflows/docker-validation.yml`.)*
