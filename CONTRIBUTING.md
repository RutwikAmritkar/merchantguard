# Contributing to MerchantGuard

Thank you for your interest in **MerchantGuard Automation**. This is a personal SDET portfolio project, and contributions or feedback that improve reliability, clarity, or Playwright best practices are welcome.

## Development Standards

1. **TypeScript Strict Mode:** All code under `automation/` must pass `npm run typecheck:automation` (`strict: true`, `noUncheckedIndexedAccess: true`).
2. **Linting & Formatting:** Run `npm run quality:check` (TypeScript + ESLint + Prettier) before submitting changes.
3. **Playwright Native Practices:**
   - Avoid `page.waitForTimeout()` and `force: true`.
   - Use web-first assertions (`expect(locator).toBeVisible()`, etc.) and native `test.extend` fixtures.
   - Keep financial assertions in integer cents (`automation/utils/financial.ts`).
4. **Public Demo Etiquette:**
   - Never hardcode shared public credentials (e.g., `john/demo`) for mutable operations.
   - Never run load tests or global database reset operations against `parabank.parasoft.com`.
   - Keep controlled failure demonstrations isolated under `PW_DIAGNOSTIC_LAB=true`.
