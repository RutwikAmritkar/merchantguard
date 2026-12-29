import { MOCK_ACCOUNTS_SUCCESS } from "../../../../test-assets/mocks/accounts.mock.js";
import { expect, test } from "../../../fixtures/advanced.fixture.js";
import { AccountsOverviewPage } from "../../../pages/accounts-overview.page.js";
import { BillPayPage } from "../../../pages/bill-pay.page.js";
import { OpenAccountPage } from "../../../pages/open-account.page.js";
import { TransferFundsPage } from "../../../pages/transfer-funds.page.js";

test.describe("Visual Regression Suite @advanced @visual", () => {
  test("VIS-001: Login panel layout matches baseline @smoke", async ({ loginPage, page }) => {
    await loginPage.goto();
    await expect(loginPage.loginButton).toBeVisible();
    await expect(page.locator("#loginPanel")).toHaveScreenshot("login-panel.png", {
      maxDiffPixelRatio: 0.02,
    });
  });

  test("VIS-002: Registration form layout matches baseline", async ({ registrationPage, page }) => {
    await registrationPage.goto();
    await expect(registrationPage.registerButton).toBeVisible();
    await expect(page.locator("#rightPanel")).toHaveScreenshot("registration-panel.png", {
      maxDiffPixelRatio: 0.02,
    });
  });

  test("VIS-003: Accounts Overview table with deterministic mock matches baseline", async ({
    authenticatedPage,
    routeManager,
    page,
  }) => {
    await routeManager.register("**/services_proxy/bank/customers/*/accounts", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(MOCK_ACCOUNTS_SUCCESS),
      });
    });

    const overview = new AccountsOverviewPage(authenticatedPage);
    await overview.goto();
    await expect(overview.accountTable.rowByAccountId("90001")).toBeVisible();
    await expect(page.locator("#accountTable")).toHaveScreenshot("accounts-table.png", {
      maxDiffPixelRatio: 0.02,
    });
  });

  test("VIS-004: Open New Account form matches baseline", async ({ authenticatedPage, page }) => {
    const openPage = new OpenAccountPage(authenticatedPage);
    await openPage.goto();
    await openPage.fromAccountSelect.locator("option").first().waitFor({ state: "attached" });
    await expect(page.locator("#rightPanel")).toHaveScreenshot("open-account-panel.png", {
      mask: [openPage.fromAccountSelect],
      maxDiffPixelRatio: 0.02,
    });
  });

  test("VIS-005: Transfer Funds form matches baseline", async ({ authenticatedPage, page }) => {
    const transferPage = new TransferFundsPage(authenticatedPage);
    await transferPage.goto();
    await transferPage.fromAccountSelect.locator("option").first().waitFor({ state: "attached" });
    await expect(page.locator("#rightPanel")).toHaveScreenshot("transfer-funds-panel.png", {
      mask: [transferPage.fromAccountSelect, transferPage.toAccountSelect],
      maxDiffPixelRatio: 0.02,
    });
  });

  test("VIS-006: Bill Payment form matches baseline", async ({ authenticatedPage, page }) => {
    const billPay = new BillPayPage(authenticatedPage);
    await billPay.goto();
    await billPay.fromAccountSelect.locator("option").first().waitFor({ state: "attached" });
    await expect(page.locator("#rightPanel")).toHaveScreenshot("bill-pay-panel.png", {
      mask: [billPay.fromAccountSelect],
      maxDiffPixelRatio: 0.02,
    });
  });
});
