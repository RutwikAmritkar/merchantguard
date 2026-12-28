import { expectTransferBalances } from "../../../assertions/index.js";
import { ACCOUNT_TYPES } from "../../../config/constants.js";
import { loadOwnedApiCustomer } from "../../../fixtures/auth.fixture.js";
import { expect, test } from "../../../fixtures/test.fixture.js";
import { BillPayDataFactory } from "../../../test-data/factories/index.js";
import { dollarsToCents, expectedBillPayBalanceCents } from "../../../utils/financial.js";

test.describe("API-Only Banking Journeys @api @api-e2e @regression", () => {
  test("API-E2E-001: account creation, retrieval, list inclusion, and initial funding @p0 @positive", async ({
    api,
  }) => {
    const owned = loadOwnedApiCustomer();
    const customerId = (await api.auth.login(owned.username, owned.password)).body.id;

    const initialAccounts = (await api.customers.getAccounts(customerId)).body;
    const fundingId = initialAccounts[0]!.id;
    const fundingBefore = dollarsToCents(initialAccounts[0]!.balance);

    const created = await api.accounts.createAccount(customerId, ACCOUNT_TYPES.CHECKING, fundingId);
    expect(created.status).toBe(200);
    expect(created.body.type).toBe("CHECKING");
    expect(created.body.customerId).toBe(customerId);

    const fetched = await api.accounts.getAccount(created.body.id);
    expect(fetched.status).toBe(200);
    expect(fetched.body.id).toBe(created.body.id);

    const fundingAfter = dollarsToCents((await api.accounts.getAccount(fundingId)).body.balance);
    expect(fundingAfter + dollarsToCents(fetched.body.balance)).toBe(fundingBefore);
  });

  test("API-E2E-002: fund transfer reconciliation and transaction history verification @p0 @financial @positive", async ({
    api,
  }) => {
    const owned = loadOwnedApiCustomer();
    const customerId = (await api.auth.login(owned.username, owned.password)).body.id;

    const accounts = (await api.customers.getAccounts(customerId)).body;
    const sourceId = accounts[0]!.id;
    const destId =
      accounts[1]?.id ??
      (await api.accounts.createAccount(customerId, ACCOUNT_TYPES.SAVINGS, sourceId)).body.id;

    const srcBefore = dollarsToCents((await api.accounts.getAccount(sourceId)).body.balance);
    const dstBefore = dollarsToCents((await api.accounts.getAccount(destId)).body.balance);

    const transferRes = await api.transfers.transfer(sourceId, destId, "19.50");
    expect(transferRes.status).toBe(200);

    const srcAfter = dollarsToCents((await api.accounts.getAccount(sourceId)).body.balance);
    const dstAfter = dollarsToCents((await api.accounts.getAccount(destId)).body.balance);

    expectTransferBalances({
      sourceBeforeCents: srcBefore,
      destBeforeCents: dstBefore,
      transferAmountCents: dollarsToCents("19.50"),
      sourceAfterCents: srcAfter,
      destAfterCents: dstAfter,
    });

    const destTxns = await api.transactions.getAccountTransactions(destId);
    expect(
      destTxns.body.some((t) => t.type === "Credit" && dollarsToCents(t.amount) === 1950),
    ).toBe(true);
  });

  test("API-E2E-003: bill payment debit and transaction search reconciliation @p0 @financial @positive", async ({
    api,
  }) => {
    const owned = loadOwnedApiCustomer();
    const customerId = (await api.auth.login(owned.username, owned.password)).body.id;
    const fundingId = (await api.customers.getAccounts(customerId)).body[0]!.id;

    const beforeCents = dollarsToCents((await api.accounts.getAccount(fundingId)).body.balance);
    const payee = BillPayDataFactory.buildPayee();

    const payRes = await api.billPay.payBill(fundingId, "16.40", payee);
    expect(payRes.status).toBe(200);

    const afterCents = dollarsToCents((await api.accounts.getAccount(fundingId)).body.balance);
    expect(afterCents).toBe(expectedBillPayBalanceCents(beforeCents, 1640));

    const searchRes = await api.transactions.findByAmount(fundingId, "16.40");
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.some((t) => t.description.includes(payee.name))).toBe(true);
  });
});
