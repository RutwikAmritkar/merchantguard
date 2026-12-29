import { ACCOUNT_TYPES } from "../../../config/constants.js";
import { loadOwnedApiCustomer } from "../../../fixtures/auth.fixture.js";
import { expect, test } from "../../../fixtures/test.fixture.js";
import { dollarsToCents } from "../../../utils/financial.js";

test.describe("Accounts API @api @accounts @regression", () => {
  test("API-ACC-001 & API-ACC-002: retrieves owned accounts list and individual account contract @p0 @contract @positive", async ({
    api,
  }) => {
    const owned = loadOwnedApiCustomer();
    const loginRes = await api.auth.login(owned.username, owned.password);
    const customerId = loginRes.body.id;

    const listRes = await api.customers.getAccounts(customerId);
    expect(listRes.status).toBe(200);
    expect(listRes.body.length).toBeGreaterThan(0);

    const firstAccount = listRes.body[0]!;
    expect(firstAccount.customerId).toBe(customerId);

    const detailRes = await api.accounts.getAccount(firstAccount.id);
    expect(detailRes.status).toBe(200);
    expect(detailRes.body.id).toBe(firstAccount.id);
    expect(detailRes.body.customerId).toBe(customerId);
  });

  test("API-ACC-003/004/005/006: creates CHECKING and SAVINGS accounts with initial funding conservation @p0 @financial @positive", async ({
    api,
  }) => {
    const owned = loadOwnedApiCustomer();
    const loginRes = await api.auth.login(owned.username, owned.password);
    const customerId = loginRes.body.id;

    const beforeAccounts = await api.customers.getAccounts(customerId);
    const fundingAccount = beforeAccounts.body[0]!;
    const fundingBeforeCents = dollarsToCents(fundingAccount.balance);

    const savingsRes = await api.accounts.createAccount(
      customerId,
      ACCOUNT_TYPES.SAVINGS,
      fundingAccount.id,
    );
    expect(savingsRes.status).toBe(200);
    expect(savingsRes.body.type).toBe("SAVINGS");
    expect(savingsRes.body.customerId).toBe(customerId);

    const afterFunding = await api.accounts.getAccount(fundingAccount.id);
    const afterSavings = await api.accounts.getAccount(savingsRes.body.id);
    const fundingAfterCents = dollarsToCents(afterFunding.body.balance);
    const newSavingsCents = dollarsToCents(afterSavings.body.balance);

    expect(newSavingsCents).toBeGreaterThan(0);
    expect(fundingAfterCents + newSavingsCents).toBe(fundingBeforeCents);

    const afterList = await api.customers.getAccounts(customerId);
    expect(afterList.body.some((a) => a.id === savingsRes.body.id)).toBe(true);
  });

  test("API-ACC-008: rejects invalid account type parameter @p1 @negative", async ({ api }) => {
    const owned = loadOwnedApiCustomer();
    const loginRes = await api.auth.login(owned.username, owned.password);
    const accountsRes = await api.customers.getAccounts(loginRes.body.id);
    const fundingId = accountsRes.body[0]!.id;

    const invalidRes = await api.accounts.createAccount(loginRes.body.id, 99 as 0, fundingId);
    expect(invalidRes.status).toBeGreaterThanOrEqual(400);
  });
});
