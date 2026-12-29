# Security Policy

## Scope & Synthetic Data Policy

MerchantGuard Automation targets the public **ParaBank by Parasoft** demonstration environment (`https://parabank.parasoft.com/parabank/`).

- **No Real Credentials:** All customers, accounts, payees, SSNs, and transactions are synthetically generated at runtime.
- **No Secret Commits:** `.env`, `playwright/.auth/`, `artifacts/`, and raw traces are excluded via `.gitignore` and `.dockerignore`.
- **Log & Artifact Sanitization:** `automation/utils/logger.ts` and `automation/reporting/sanitizers/secret-sanitizer.ts` redact URL credentials, `JSESSIONID` cookies, `Bearer`/`Basic` tokens, and sensitive fields before persisting diagnostic records or HTML dashboards.
- **XSS Protection:** `automation/reporting/dashboard/dashboard-generator.ts` escapes all dynamic text with `escapeHtml()`.

## Reporting a Vulnerability

If you discover a security issue or accidental secret exposure in this repository:

1. **Do not** open a public GitHub issue with sensitive details.
2. Contact the maintainer (**Rutwik Amritkar**) privately via GitHub profile contact or repository security advisories.
3. Include affected file paths and reproduction steps without real credentials.
