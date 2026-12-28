import { loadOwnedApiCustomer } from "../../../fixtures/auth.fixture.js";
import { expect, test } from "../../../fixtures/test.fixture.js";
import { BillPayDataFactory } from "../../../test-data/factories/index.js";
import { dollarsToCents, formatParaBankDate } from "../../../utils/financial.js";

test.describe("Transactions Retrieval & Search API @api @transactions @regression", () => {
  test("API-TXN-001/002/004/005/006: retrieves history, single txn by ID, and searches by amount/date/range @p1 @positive", async ({
    api,
  }) => {
    const owned = loadOwnedApiCustomer();
    const loginRes = await api.auth.login(owned.username, owned.password);
    const accountId = (await api.customers.getAccounts(loginRes.body.id)).body[0]!.id;

    // Create a deterministic bill-pay transaction for this account
    const payee = BillPayDataFactory.buildPayee();
    const payRes = await api.billPay.payBill(accountId, "14.25", payee);
    expect(payRes.status).toBe(200);

    const historyRes = await api.transactions.getAccountTransactions(accountId);
    expect(historyRes.status).toBe(200);
    const createdTxn = historyRes.body.find((t) => t.description.includes(payee.name));
    expect(createdTxn).toBeDefined();

    const byIdRes = await api.transactions.getById(createdTxn!.id);
    expect(byIdRes.status).toBe(200);
    expect(byIdRes.body.id).toBe(createdTxn!.id);
    expect(dollarsToCents(byIdRes.body.amount)).toBe(1425);

    const byAmountRes = await api.transactions.findByAmount(accountId, "14.25");
    expect(byAmountRes.status).toBe(200);
    expect(byAmountRes.body.some((t) => t.id === createdTxn!.id)).toBe(true);

    const todayStr = formatParaBankDate(new Date());
    const byDateRes = await api.transactions.findByDate(accountId, todayStr);
    expect(byDateRes.status).toBe(200);
    expect(byDateRes.body.some((t) => t.id === createdTxn!.id)).toBe(true);

    const byRangeRes = await api.transactions.findByDateRange(accountId, todayStr, todayStr);
    expect(byRangeRes.status).toBe(200);
    expect(byRangeRes.body.some((t) => t.id === createdTxn!.id)).toBe(true);
  });

  test("API-TXN-007: returns empty array for non-matching synthetic amount @p1 @negative", async ({
    api,
  }) => {
    const owned = loadOwnedApiCustomer();
    const loginRes = await api.auth.login(owned.username, owned.password);
    const accountId = (await api.customers.getAccounts(loginRes.body.id)).body[0]!.id;

    const res = await api.transactions.findByAmount(accountId, "888888.88");
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(0);
  });
});
