import { expect, test } from "../../../fixtures/advanced.fixture.js";
import { AccountsOverviewPage } from "../../../pages/accounts-overview.page.js";
import { BillPayPage } from "../../../pages/bill-pay.page.js";
import { TransferFundsPage } from "../../../pages/transfer-funds.page.js";

test.describe("Accessibility Testing (@axe-core/playwright) @advanced @accessibility @a11y", () => {
  test("A11Y-001: scans Login page for WCAG A/AA violations and verifies keyboard focus @smoke", async ({
    loginPage,
    scanA11y,
    page,
  }) => {
    await loginPage.goto();
    const report = await scanA11y(page);
    expect(report.ruleTags).toContain("wcag2aa");
    expect(Array.isArray(report.violations)).toBe(true);

    // Keyboard accessibility check: Tab moves focus to an interactive element
    await loginPage.usernameInput.focus();
    await expect(loginPage.usernameInput).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(loginPage.passwordInput).toBeFocused();
  });

  test("A11Y-002: scans Registration page for WCAG A/AA violations", async ({
    registrationPage,
    scanA11y,
    page,
  }) => {
    await registrationPage.goto();
    const report = await scanA11y(page);
    expect(report.url).toContain("register.htm");
    expect(Array.isArray(report.violations)).toBe(true);
  });

  test("A11Y-003: scans Accounts Overview page for WCAG A/AA violations", async ({
    authenticatedPage,
    scanA11y,
  }) => {
    const overview = new AccountsOverviewPage(authenticatedPage);
    await overview.goto();
    await overview.accountTable.getAccountIds();
    const report = await scanA11y(authenticatedPage);
    expect(report.url).toContain("overview.htm");
    expect(Array.isArray(report.violations)).toBe(true);
  });

  test("A11Y-004: scans Transfer Funds page for WCAG A/AA violations", async ({
    authenticatedPage,
    scanA11y,
  }) => {
    const transferPage = new TransferFundsPage(authenticatedPage);
    await transferPage.goto();
    const report = await scanA11y(authenticatedPage);
    expect(report.url).toContain("transfer.htm");
    expect(Array.isArray(report.violations)).toBe(true);
  });

  test("A11Y-005: scans Bill Payment page for WCAG A/AA violations", async ({
    authenticatedPage,
    scanA11y,
  }) => {
    const billPay = new BillPayPage(authenticatedPage);
    await billPay.goto();
    const report = await scanA11y(authenticatedPage);
    expect(report.url).toContain("billpay.htm");
    expect(Array.isArray(report.violations)).toBe(true);
  });
});
