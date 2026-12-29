import { expectThreeWayBillPayReconciliation } from "../../../assertions/cross-layer.assertions.js";
import { expect, test } from "../../../fixtures/test.fixture.js";
import { AccountDetailsPage } from "../../../pages/account-details.page.js";
import { AccountsOverviewPage } from "../../../pages/accounts-overview.page.js";
import { BillPayPage } from "../../../pages/bill-pay.page.js";
import { BillPayDataFactory } from "../../../test-data/factories/index.js";
import { dollarsToCents } from "../../../utils/financial.js";

test.describe("Hybrid Bill Payments @hybrid @billpay @financial", () => {
  test("HYB-BILL-001/003: pays bill via UI and verifies 3-way balance reconciliation + API transaction @p0 @positive", async ({
    authenticatedPage,
    registeredCustomer,
    api,
  }) => {
    const loginRes = await api.auth.login(registeredCustomer.username, registeredCustomer.password);
    const fundingAccount = (await api.customers.getAccounts(loginRes.body.id)).body[0]!;
    const beforeCents = dollarsToCents(fundingAccount.balance);

    const payee = BillPayDataFactory.buildPayee();
    const billPay = new BillPayPage(authenticatedPage);
    await billPay.goto();
    await billPay.payBill(payee, "22.75", String(fundingAccount.id));
    await expect(billPay.completeHeading).toBeVisible();

    const overview = new AccountsOverviewPage(authenticatedPage);
    await overview.goto();
    const uiAfterCents = await overview.getAccountBalance(String(fundingAccount.id));
    const apiAfterCents = dollarsToCents(
      (await api.accounts.getAccount(fundingAccount.id)).body.balance,
    );

    expectThreeWayBillPayReconciliation({
      accountId: fundingAccount.id,
      beforeCents,
      paymentAmountCents: dollarsToCents("22.75"),
      uiAfterCents,
      apiAfterCents,
    });

    const txns = await api.transactions.getAccountTransactions(fundingAccount.id);
    expect(txns.body.some((t) => t.description.includes(payee.name))).toBe(true);
  });

  test("HYB-BILL-002: pays bill via API and verifies transaction appears in UI Account Details @p1 @positive", async ({
    authenticatedPage,
    registeredCustomer,
    api,
  }) => {
    const loginRes = await api.auth.login(registeredCustomer.username, registeredCustomer.password);
    const fundingId = (await api.customers.getAccounts(loginRes.body.id)).body[0]!.id;
    const payee = BillPayDataFactory.buildPayee();

    const payRes = await api.billPay.payBill(fundingId, "17.20", payee);
    expect(payRes.status).toBe(200);

    const details = new AccountDetailsPage(authenticatedPage);
    await details.goto(String(fundingId));
    await expect(details.transactionRows.filter({ hasText: payee.name })).toBeVisible();
  });
});
