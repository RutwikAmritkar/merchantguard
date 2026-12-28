import { expect, test } from "../../../fixtures/test.fixture.js";
import { BankingWorkflow } from "../../../workflows/index.js";

test.describe("Transaction History & Search @ui @transaction", () => {
  test("TXN-001 & TXN-003: finds owned transfer transaction by exact amount @positive", async ({
    registeredCustomer,
    loginPage,
    accountsOverviewPage,
    openAccountPage,
    transferFundsPage,
    findTransactionsPage,
  }) => {
    await loginPage.goto();
    await loginPage.login(registeredCustomer.username, registeredCustomer.password);
    await expect(accountsOverviewPage.heading).toBeVisible();

    const workflow = new BankingWorkflow(accountsOverviewPage, openAccountPage, transferFundsPage);
    const { sourceAccountId } = await workflow.openSavingsAndTransfer("33.25");

    await findTransactionsPage.goto();
    await findTransactionsPage.findByAmount("33.25", sourceAccountId);
    await expect(findTransactionsPage.resultsHeading).toBeVisible();
    await expect(findTransactionsPage.resultRows.filter({ hasText: "$33.25" })).toBeVisible();
  });

  test("TXN-006: returns empty results for non-matching synthetic amount @negative", async ({
    registeredCustomer,
    loginPage,
    accountsOverviewPage,
    findTransactionsPage,
  }) => {
    await loginPage.goto();
    await loginPage.login(registeredCustomer.username, registeredCustomer.password);
    await expect(accountsOverviewPage.heading).toBeVisible();

    await findTransactionsPage.goto();
    await findTransactionsPage.findByAmount("999999.99");
    await expect(findTransactionsPage.resultsHeading).toBeVisible();
    await expect(findTransactionsPage.validResultRows).toHaveCount(0);
  });
});
