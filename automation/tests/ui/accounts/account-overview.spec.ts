import { expect, test } from "../../../fixtures/test.fixture.js";

test.describe("Accounts — Overview & Details @ui @account", () => {
  test("ACC-001 & ACC-006: displays initial account and accurate total balance @smoke @positive", async ({
    registeredCustomer,
    loginPage,
    accountsOverviewPage,
  }) => {
    await loginPage.goto();
    await loginPage.login(registeredCustomer.username, registeredCustomer.password);
    await expect(accountsOverviewPage.heading).toBeVisible();

    const accountIds = await accountsOverviewPage.accountTable.getAccountIds();
    expect(accountIds.length).toBeGreaterThan(0);

    let sumCents = 0;
    for (const id of accountIds) {
      sumCents += await accountsOverviewPage.getAccountBalance(id);
    }
    const displayedTotalCents = await accountsOverviewPage.accountTable.getDisplayedTotalCents();
    expect(displayedTotalCents).toBe(sumCents);
  });

  test("ACC-004: opens account details and displays balance matching overview @positive", async ({
    registeredCustomer,
    loginPage,
    accountsOverviewPage,
    accountDetailsPage,
  }) => {
    await loginPage.goto();
    await loginPage.login(registeredCustomer.username, registeredCustomer.password);
    await expect(accountsOverviewPage.heading).toBeVisible();

    const accountIds = await accountsOverviewPage.accountTable.getAccountIds();
    const accountId = accountIds[0]!;
    const overviewBalance = await accountsOverviewPage.getAccountBalance(accountId);

    await accountsOverviewPage.accountTable.openAccount(accountId);
    await expect(accountDetailsPage.heading).toBeVisible();
    await expect(accountDetailsPage.accountIdCell).toHaveText(accountId);
    expect(await accountDetailsPage.getBalanceCents()).toBe(overviewBalance);
  });
});
