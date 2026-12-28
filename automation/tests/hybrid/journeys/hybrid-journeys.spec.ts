import {
  expectThreeWayBillPayReconciliation,
  expectThreeWayTransferReconciliation,
} from "../../../assertions/cross-layer.assertions.js";
import { ACCOUNT_TYPES } from "../../../config/constants.js";
import { expect, test } from "../../../fixtures/test.fixture.js";
import { AccountsOverviewPage } from "../../../pages/accounts-overview.page.js";
import { BillPayPage } from "../../../pages/bill-pay.page.js";
import { FindTransactionsPage } from "../../../pages/find-transactions.page.js";
import { TransferFundsPage } from "../../../pages/transfer-funds.page.js";
import { BillPayDataFactory } from "../../../test-data/factories/index.js";
import { dollarsToCents } from "../../../utils/financial.js";

test.describe("Hybrid End-to-End Banking Journeys @hybrid @hybrid-e2e", () => {
  test("HYB-E2E-001: onboarding, API account provisioning, and UI verification @p0 @positive", async ({
    authenticatedPage,
    registeredCustomer,
    api,
  }) => {
    const loginRes = await api.auth.login(registeredCustomer.username, registeredCustomer.password);
    const customerId = loginRes.body.id;
    const fundingId = (await api.customers.getAccounts(customerId)).body[0]!.id;

    const created = await api.accounts.createAccount(customerId, ACCOUNT_TYPES.CHECKING, fundingId);
    expect(created.status).toBe(200);
    const newId = String(created.body.id);

    const overview = new AccountsOverviewPage(authenticatedPage);
    await overview.goto();
    await expect(overview.accountTable.rowByAccountId(newId)).toBeVisible();
  });

  test("HYB-E2E-002: API-provisioned accounts, UI transfer, and 3-way reconciliation @p0 @financial @positive", async ({
    authenticatedPage,
    provisionedAccountPair,
    api,
  }) => {
    const srcId = String(provisionedAccountPair.sourceAccountId);
    const dstId = String(provisionedAccountPair.destAccountId);

    const transferPage = new TransferFundsPage(authenticatedPage);
    await transferPage.goto();
    await transferPage.transferFunds("28.50", srcId, dstId);

    const overview = new AccountsOverviewPage(authenticatedPage);
    await overview.goto();
    const uiSrc = await overview.getAccountBalance(srcId);
    const uiDst = await overview.getAccountBalance(dstId);
    const apiSrc = dollarsToCents(
      (await api.accounts.getAccount(provisionedAccountPair.sourceAccountId)).body.balance,
    );
    const apiDst = dollarsToCents(
      (await api.accounts.getAccount(provisionedAccountPair.destAccountId)).body.balance,
    );

    expectThreeWayTransferReconciliation({
      sourceAccountId: srcId,
      destAccountId: dstId,
      sourceBeforeCents: provisionedAccountPair.sourceInitialCents,
      destBeforeCents: provisionedAccountPair.destInitialCents,
      transferAmountCents: dollarsToCents("28.50"),
      uiSourceAfterCents: uiSrc,
      uiDestAfterCents: uiDst,
      apiSourceAfterCents: apiSrc,
      apiDestAfterCents: apiDst,
    });
  });

  test("HYB-E2E-003: UI bill payment, API debit verification, and UI transaction search @p0 @financial @positive", async ({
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
    await billPay.payBill(payee, "13.60", String(fundingAccount.id));
    await expect(billPay.completeHeading).toBeVisible();

    const overview = new AccountsOverviewPage(authenticatedPage);
    await overview.goto();
    const uiAfter = await overview.getAccountBalance(String(fundingAccount.id));
    const apiAfter = dollarsToCents(
      (await api.accounts.getAccount(fundingAccount.id)).body.balance,
    );

    expectThreeWayBillPayReconciliation({
      accountId: fundingAccount.id,
      beforeCents,
      paymentAmountCents: dollarsToCents("13.60"),
      uiAfterCents: uiAfter,
      apiAfterCents: apiAfter,
    });

    const findPage = new FindTransactionsPage(authenticatedPage);
    await findPage.goto();
    await findPage.findByAmount("13.60", String(fundingAccount.id));
    await expect(findPage.resultRows.filter({ hasText: payee.name })).toBeVisible();
  });
});
