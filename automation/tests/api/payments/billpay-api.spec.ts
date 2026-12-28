import { loadOwnedApiCustomer } from "../../../fixtures/auth.fixture.js";
import { expect, test } from "../../../fixtures/test.fixture.js";
import { BillPayDataFactory } from "../../../test-data/factories/index.js";
import { dollarsToCents, expectedBillPayBalanceCents } from "../../../utils/financial.js";

test.describe("Bill Payment API @api @billpay @financial @regression", () => {
  test("API-BILL-001/002/003/004: pays bill via API, validates contract, exact debit, and transaction record @p0 @contract @positive", async ({
    api,
  }) => {
    const owned = loadOwnedApiCustomer();
    const loginRes = await api.auth.login(owned.username, owned.password);
    const fundingId = (await api.customers.getAccounts(loginRes.body.id)).body[0]!.id;

    const beforeCents = dollarsToCents((await api.accounts.getAccount(fundingId)).body.balance);
    const payee = BillPayDataFactory.buildPayee();

    const payRes = await api.billPay.payBill(fundingId, "18.50", payee);
    expect(payRes.status).toBe(200);
    expect(payRes.body.payeeName).toBe(payee.name);
    expect(dollarsToCents(payRes.body.amount)).toBe(1850);

    const afterCents = dollarsToCents((await api.accounts.getAccount(fundingId)).body.balance);
    expect(afterCents).toBe(expectedBillPayBalanceCents(beforeCents, 1850));

    const txns = await api.transactions.getAccountTransactions(fundingId);
    expect(txns.body.some((t) => t.description.includes(payee.name))).toBe(true);
  });

  test("API-BILL-006: rejects invalid funding account ID @p1 @negative", async ({ api }) => {
    const payee = BillPayDataFactory.buildPayee();
    const res = await api.billPay.payBill(-1, "10.00", payee);
    expect(res.status).toBeGreaterThanOrEqual(400);
  });
});
