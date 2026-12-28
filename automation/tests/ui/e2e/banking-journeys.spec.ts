import { expectTransferBalances } from "../../../assertions/index.js";
import { expect, test } from "../../../fixtures/test.fixture.js";
import { BillPayDataFactory, CustomerDataFactory } from "../../../test-data/factories/index.js";
import { dollarsToCents, expectedBillPayBalanceCents } from "../../../utils/financial.js";
import { BankingWorkflow } from "../../../workflows/index.js";

test.describe("End-to-End Banking Journeys @ui @e2e", () => {
  test("E2E-001: customer onboarding, checking account creation, overview check, and logout @positive", async ({
    registrationPage,
    accountsOverviewPage,
    openAccountPage,
    loginPage,
    resourceRegistry,
  }, testInfo) => {
    const customer = CustomerDataFactory.build({}, testInfo.workerIndex);
    resourceRegistry.register({
      type: "customer",
      id: customer.username,
      cleanupEligible: false,
      cleanupOrder: 1,
    });

    await registrationPage.goto();
    await registrationPage.registerCustomer(customer);
    await expect(registrationPage.successHeading).toContainText(`Welcome ${customer.username}`);

    await accountsOverviewPage.goto();
    const initialIds = await accountsOverviewPage.accountTable.getAccountIds();
    expect(initialIds.length).toBeGreaterThan(0);

    await openAccountPage.goto();
    const checkingId = await openAccountPage.openNewAccount("CHECKING", initialIds[0]);
    await expect(openAccountPage.openedHeading).toBeVisible();

    await accountsOverviewPage.goto();
    await expect(accountsOverviewPage.accountTable.rowByAccountId(checkingId)).toBeVisible();

    await accountsOverviewPage.logout();
    await expect(loginPage.loginButton).toBeVisible();
  });

  test("E2E-002: account funding, fund transfer conservation, and bill payment debit @positive", async ({
    registeredCustomer,
    loginPage,
    accountsOverviewPage,
    openAccountPage,
    transferFundsPage,
    billPayPage,
  }) => {
    await loginPage.goto();
    await loginPage.login(registeredCustomer.username, registeredCustomer.password);
    await expect(accountsOverviewPage.heading).toBeVisible();

    const workflow = new BankingWorkflow(accountsOverviewPage, openAccountPage, transferFundsPage);
    const transfer = await workflow.openSavingsAndTransfer("40.00");

    expectTransferBalances({
      sourceBeforeCents: transfer.sourceBeforeCents,
      destBeforeCents: transfer.destBeforeCents,
      transferAmountCents: dollarsToCents("40.00"),
      sourceAfterCents: transfer.sourceAfterCents,
      destAfterCents: transfer.destAfterCents,
    });

    const payee = BillPayDataFactory.buildPayee();
    await billPayPage.goto();
    await billPayPage.payBill(payee, "15.00", transfer.sourceAccountId);
    await expect(billPayPage.completeHeading).toBeVisible();
    await expect(billPayPage.payeeNameResult).toHaveText(payee.name);
    await expect(billPayPage.amountResult).toContainText("15.00");

    await accountsOverviewPage.goto();
    const finalSourceBalance = await accountsOverviewPage.getAccountBalance(
      transfer.sourceAccountId,
    );
    expect(finalSourceBalance).toBe(
      expectedBillPayBalanceCents(transfer.sourceAfterCents, dollarsToCents("15.00")),
    );
  });
});
