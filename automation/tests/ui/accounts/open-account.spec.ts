import { expect, test } from "../../../fixtures/test.fixture.js";

test.describe("Accounts — Open Checking & Savings @ui @account", () => {
  test("ACC-002: opens a CHECKING account and verifies it in Account Details @positive", async ({
    registeredCustomer,
    loginPage,
    accountsOverviewPage,
    openAccountPage,
    accountDetailsPage,
  }) => {
    await loginPage.goto();
    await loginPage.login(registeredCustomer.username, registeredCustomer.password);
    await expect(accountsOverviewPage.heading).toBeVisible();

    await openAccountPage.goto();
    const newAccountId = await openAccountPage.openNewAccount("CHECKING");
    await expect(openAccountPage.openedHeading).toBeVisible();

    await openAccountPage.newAccountIdLink.click();
    await expect(accountDetailsPage.heading).toBeVisible();
    await expect(accountDetailsPage.accountIdCell).toHaveText(newAccountId);
    await expect(accountDetailsPage.accountTypeCell).toHaveText("CHECKING");
  });

  test("ACC-003 & ACC-005: opens SAVINGS account and verifies combined balance conservation @positive", async ({
    registeredCustomer,
    loginPage,
    accountsOverviewPage,
    openAccountPage,
    accountDetailsPage,
  }) => {
    await loginPage.goto();
    await loginPage.login(registeredCustomer.username, registeredCustomer.password);
    await expect(accountsOverviewPage.heading).toBeVisible();

    const initialIds = await accountsOverviewPage.accountTable.getAccountIds();
    const fundingId = initialIds[0]!;
    const fundingBefore = await accountsOverviewPage.getAccountBalance(fundingId);

    await openAccountPage.goto();
    const savingsId = await openAccountPage.openNewAccount("SAVINGS", fundingId);
    await expect(openAccountPage.openedHeading).toBeVisible();

    await openAccountPage.newAccountIdLink.click();
    await expect(accountDetailsPage.accountTypeCell).toHaveText("SAVINGS");

    await accountsOverviewPage.goto();
    const fundingAfter = await accountsOverviewPage.getAccountBalance(fundingId);
    const savingsBalance = await accountsOverviewPage.getAccountBalance(savingsId);
    expect(savingsBalance).toBeGreaterThan(0);
    expect(fundingAfter + savingsBalance).toBe(fundingBefore);
  });
});
