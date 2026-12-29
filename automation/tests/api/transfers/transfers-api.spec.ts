import { expectTransferBalances } from "../../../assertions/index.js";
import { ACCOUNT_TYPES } from "../../../config/constants.js";
import { loadOwnedApiCustomer } from "../../../fixtures/auth.fixture.js";
import { expect, test } from "../../../fixtures/test.fixture.js";
import { dollarsToCents } from "../../../utils/financial.js";

test.describe("Fund Transfers API @api @transfer @financial @regression", () => {
  test("API-TRF-001/002/003/008: transfers funds between owned accounts with exact reconciliation and txn records @p0 @positive", async ({
    api,
  }) => {
    const owned = loadOwnedApiCustomer();
    const loginRes = await api.auth.login(owned.username, owned.password);
    const customerId = loginRes.body.id;

    const initialAccounts = await api.customers.getAccounts(customerId);
    const sourceId = initialAccounts.body[0]!.id;
    const destRes = await api.accounts.createAccount(customerId, ACCOUNT_TYPES.SAVINGS, sourceId);
    const destId = destRes.body.id;

    const srcBefore = dollarsToCents((await api.accounts.getAccount(sourceId)).body.balance);
    const dstBefore = dollarsToCents((await api.accounts.getAccount(destId)).body.balance);

    const transferRes = await api.transfers.transfer(sourceId, destId, "25.00");
    expect(transferRes.status).toBe(200);

    const srcAfter = dollarsToCents((await api.accounts.getAccount(sourceId)).body.balance);
    const dstAfter = dollarsToCents((await api.accounts.getAccount(destId)).body.balance);

    expectTransferBalances({
      sourceBeforeCents: srcBefore,
      destBeforeCents: dstBefore,
      transferAmountCents: dollarsToCents("25.00"),
      sourceAfterCents: srcAfter,
      destAfterCents: dstAfter,
    });

    const srcTxns = await api.transactions.getAccountTransactions(sourceId);
    expect(srcTxns.status).toBe(200);
    expect(srcTxns.body.some((t) => t.type === "Debit" && dollarsToCents(t.amount) === 2500)).toBe(
      true,
    );
  });

  test("API-TRF-004: transfers decimal amount ($11.75) with exact cent precision @p0 @positive", async ({
    api,
  }) => {
    const owned = loadOwnedApiCustomer();
    const loginRes = await api.auth.login(owned.username, owned.password);
    const accounts = (await api.customers.getAccounts(loginRes.body.id)).body;
    const sourceId = accounts[0]!.id;
    const destId =
      accounts[1]?.id ??
      (await api.accounts.createAccount(loginRes.body.id, ACCOUNT_TYPES.SAVINGS, sourceId)).body.id;

    const srcBefore = dollarsToCents((await api.accounts.getAccount(sourceId)).body.balance);
    const dstBefore = dollarsToCents((await api.accounts.getAccount(destId)).body.balance);

    const res = await api.transfers.transfer(sourceId, destId, "11.75");
    expect(res.status).toBe(200);

    const srcAfter = dollarsToCents((await api.accounts.getAccount(sourceId)).body.balance);
    const dstAfter = dollarsToCents((await api.accounts.getAccount(destId)).body.balance);

    expectTransferBalances({
      sourceBeforeCents: srcBefore,
      destBeforeCents: dstBefore,
      transferAmountCents: dollarsToCents("11.75"),
      sourceAfterCents: srcAfter,
      destAfterCents: dstAfter,
    });
  });

  test("API-TRF-006: rejects non-numeric transfer amount with HTTP 400/404 @p1 @negative", async ({
    api,
  }) => {
    const owned = loadOwnedApiCustomer();
    const loginRes = await api.auth.login(owned.username, owned.password);
    const sourceId = (await api.customers.getAccounts(loginRes.body.id)).body[0]!.id;

    const res = await api.transfers.transfer(sourceId, sourceId, "abc");
    expect(res.status).toBeGreaterThanOrEqual(400);
    expect(res.status).toBeLessThan(500);
  });
});
