import { ACCOUNT_TYPES } from "../../../config/constants.js";
import { expect, test } from "../../../fixtures/test.fixture.js";
import { AccountsOverviewPage } from "../../../pages/accounts-overview.page.js";
import { OpenAccountPage } from "../../../pages/open-account.page.js";
import { dollarsToCents } from "../../../utils/financial.js";

test.describe("Hybrid Account Management @hybrid @accounts @cross-layer", () => {
  test("HYB-ACC-001: creates CHECKING account via API and verifies display and balance in UI @smoke @p0 @positive", async ({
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

    const apiDetail = await api.accounts.getAccount(created.body.id);
    const expectedCents = dollarsToCents(apiDetail.body.balance);

    const overview = new AccountsOverviewPage(authenticatedPage);
    await overview.goto();
    await expect(overview.accountTable.rowByAccountId(newId)).toBeVisible();
    expect(await overview.getAccountBalance(newId)).toBe(expectedCents);
  });

  test("HYB-ACC-002/003/004: opens SAVINGS account via UI and verifies ownership and funding conservation via API @p0 @financial @positive", async ({
    authenticatedPage,
    registeredCustomer,
    api,
  }) => {
    const loginRes = await api.auth.login(registeredCustomer.username, registeredCustomer.password);
    const customerId = loginRes.body.id;
    const initialAccounts = (await api.customers.getAccounts(customerId)).body;
    const fundingAccount = initialAccounts[0]!;
    const fundingBeforeCents = dollarsToCents(fundingAccount.balance);

    const openPage = new OpenAccountPage(authenticatedPage);
    await openPage.goto();
    const newSavingsId = await openPage.openNewAccount("SAVINGS", String(fundingAccount.id));

    const apiFundingAfter = await api.accounts.getAccount(fundingAccount.id);
    const apiSavingsAfter = await api.accounts.getAccount(Number(newSavingsId));

    expect(apiSavingsAfter.body.type).toBe("SAVINGS");
    expect(apiSavingsAfter.body.customerId).toBe(customerId);
    expect(
      dollarsToCents(apiFundingAfter.body.balance) + dollarsToCents(apiSavingsAfter.body.balance),
    ).toBe(fundingBeforeCents);
  });
});
