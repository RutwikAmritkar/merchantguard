import { expect, test } from "../../../fixtures/test.fixture.js";
import { FindTransactionsPage } from "../../../pages/find-transactions.page.js";
import { BillPayDataFactory } from "../../../test-data/factories/index.js";
import { dollarsToCents } from "../../../utils/financial.js";

test.describe("Hybrid Transaction Consistency @hybrid @transactions @cross-layer", () => {
  test("HYB-TXN-001/003: creates API bill payment and verifies matching transaction in UI Find Transactions @smoke @p1 @positive", async ({
    authenticatedPage,
    registeredCustomer,
    api,
  }) => {
    const loginRes = await api.auth.login(registeredCustomer.username, registeredCustomer.password);
    const accountId = (await api.customers.getAccounts(loginRes.body.id)).body[0]!.id;
    const payee = BillPayDataFactory.buildPayee();

    const payRes = await api.billPay.payBill(accountId, "19.95", payee);
    expect(payRes.status).toBe(200);

    const apiTxns = await api.transactions.getAccountTransactions(accountId);
    const createdTxn = apiTxns.body.find((t) => t.description.includes(payee.name));
    expect(createdTxn).toBeDefined();
    expect(dollarsToCents(createdTxn!.amount)).toBe(1995);

    const findPage = new FindTransactionsPage(authenticatedPage);
    await findPage.goto();
    await findPage.findByAmount("19.95", String(accountId));
    await expect(findPage.resultsHeading).toBeVisible();
    await expect(findPage.resultRows.filter({ hasText: payee.name })).toBeVisible();
  });
});
