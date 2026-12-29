import { expect, test } from "../../../fixtures/test.fixture.js";
import { BillPayDataFactory } from "../../../test-data/factories/index.js";
import { dollarsToCents, expectedBillPayBalanceCents } from "../../../utils/financial.js";

test.describe("Bill Payment @ui @billpay", () => {
  test("BILL-001/002/003/004: pays bill with synthetic payee, verifies confirmation, exact debit, and transaction record @positive", async ({
    registeredCustomer,
    loginPage,
    accountsOverviewPage,
    billPayPage,
    accountDetailsPage,
  }) => {
    await loginPage.goto();
    await loginPage.login(registeredCustomer.username, registeredCustomer.password);
    await expect(accountsOverviewPage.heading).toBeVisible();

    const accountIds = await accountsOverviewPage.accountTable.getAccountIds();
    const fundingId = accountIds[0]!;
    const balanceBefore = await accountsOverviewPage.getAccountBalance(fundingId);

    const payee = BillPayDataFactory.buildPayee();
    await billPayPage.goto();
    await billPayPage.payBill(payee, "25.50", fundingId);

    await expect(billPayPage.completeHeading).toBeVisible();
    await expect(billPayPage.payeeNameResult).toHaveText(payee.name);
    await expect(billPayPage.amountResult).toContainText("25.50");

    await accountsOverviewPage.goto();
    const balanceAfter = await accountsOverviewPage.getAccountBalance(fundingId);
    expect(balanceAfter).toBe(expectedBillPayBalanceCents(balanceBefore, dollarsToCents("25.50")));

    await accountDetailsPage.goto(fundingId);
    await expect(accountDetailsPage.transactionRows.filter({ hasText: payee.name })).toBeVisible();
  });

  test("BILL-005: validates required payee fields @negative", async ({
    registeredCustomer,
    loginPage,
    accountsOverviewPage,
    billPayPage,
    page,
  }) => {
    await loginPage.goto();
    await loginPage.login(registeredCustomer.username, registeredCustomer.password);
    await expect(accountsOverviewPage.heading).toBeVisible();

    await billPayPage.goto();
    await billPayPage.fromAccountSelect.locator("option").first().waitFor({ state: "attached" });
    await billPayPage.sendPaymentButton.click();

    await expect(page.locator("#validationModel-name")).toBeVisible();
  });

  test("BILL-006: rejects mismatched payee account confirmation @negative", async ({
    registeredCustomer,
    loginPage,
    accountsOverviewPage,
    billPayPage,
    page,
  }) => {
    await loginPage.goto();
    await loginPage.login(registeredCustomer.username, registeredCustomer.password);
    await expect(accountsOverviewPage.heading).toBeVisible();

    const payee = BillPayDataFactory.buildPayee({ accountNumber: 12345 });
    await billPayPage.goto();
    await billPayPage.payBill(payee, "10.00", undefined, "99999");

    await expect(page.locator("#validationModel-verifyAccount-mismatch")).toBeVisible();
  });
});
