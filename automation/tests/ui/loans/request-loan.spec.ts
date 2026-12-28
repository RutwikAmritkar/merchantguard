import { expect, test } from "../../../fixtures/test.fixture.js";

test.describe("Loan Requests @ui @loan", () => {
  test("LOAN-001/002: submits valid loan request and displays outcome @positive", async ({
    registeredCustomer,
    loginPage,
    accountsOverviewPage,
    requestLoanPage,
  }) => {
    await loginPage.goto();
    await loginPage.login(registeredCustomer.username, registeredCustomer.password);
    await expect(accountsOverviewPage.heading).toBeVisible();

    await requestLoanPage.goto();
    await requestLoanPage.applyForLoan("100.00", "20.00");
    await expect(requestLoanPage.processedHeading).toBeVisible();
    await expect(requestLoanPage.loanStatusCell).toHaveText(/Approved|Denied/);
  });

  test("LOAN-004: handles empty loan request inputs with error feedback @negative", async ({
    registeredCustomer,
    loginPage,
    accountsOverviewPage,
    requestLoanPage,
    page,
  }) => {
    await loginPage.goto();
    await loginPage.login(registeredCustomer.username, registeredCustomer.password);
    await expect(accountsOverviewPage.heading).toBeVisible();

    await requestLoanPage.goto();
    await requestLoanPage.applyForLoan("", "");
    await expect(page.locator("#requestLoanError")).toBeVisible();
  });
});
