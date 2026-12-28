import { expectTransferBalances } from "../../../assertions/index.js";
import { expect, test } from "../../../fixtures/test.fixture.js";
import { dollarsToCents } from "../../../utils/financial.js";
import { BankingWorkflow } from "../../../workflows/index.js";

test.describe("Fund Transfers @ui @transfer", () => {
  test("TRF-001/002/003: transfers funds between owned accounts with exact debit, credit, and conservation @smoke @positive", async ({
    registeredCustomer,
    loginPage,
    accountsOverviewPage,
    openAccountPage,
    transferFundsPage,
  }) => {
    await loginPage.goto();
    await loginPage.login(registeredCustomer.username, registeredCustomer.password);
    await expect(accountsOverviewPage.heading).toBeVisible();

    const workflow = new BankingWorkflow(accountsOverviewPage, openAccountPage, transferFundsPage);
    const result = await workflow.openSavingsAndTransfer("50.00");

    expectTransferBalances({
      sourceBeforeCents: result.sourceBeforeCents,
      destBeforeCents: result.destBeforeCents,
      transferAmountCents: dollarsToCents("50.00"),
      sourceAfterCents: result.sourceAfterCents,
      destAfterCents: result.destAfterCents,
    });
  });

  test("TRF-004: transfers decimal amount ($12.34) with exact cent precision @positive", async ({
    registeredCustomer,
    loginPage,
    accountsOverviewPage,
    openAccountPage,
    transferFundsPage,
  }) => {
    await loginPage.goto();
    await loginPage.login(registeredCustomer.username, registeredCustomer.password);
    await expect(accountsOverviewPage.heading).toBeVisible();

    const workflow = new BankingWorkflow(accountsOverviewPage, openAccountPage, transferFundsPage);
    const result = await workflow.openSavingsAndTransfer("12.34");

    expectTransferBalances({
      sourceBeforeCents: result.sourceBeforeCents,
      destBeforeCents: result.destBeforeCents,
      transferAmountCents: dollarsToCents("12.34"),
      sourceAfterCents: result.sourceAfterCents,
      destAfterCents: result.destAfterCents,
    });
  });

  test("TRF-006: rejects empty transfer amount @negative", async ({
    registeredCustomer,
    loginPage,
    accountsOverviewPage,
    transferFundsPage,
    page,
  }) => {
    await loginPage.goto();
    await loginPage.login(registeredCustomer.username, registeredCustomer.password);
    await expect(accountsOverviewPage.heading).toBeVisible();

    await transferFundsPage.goto();
    await transferFundsPage.fromAccountSelect
      .locator("option")
      .first()
      .waitFor({ state: "attached" });
    await transferFundsPage.amountInput.fill("");
    await transferFundsPage.transferButton.click();

    await expect(page.locator("#showError")).toBeVisible();
  });
});
