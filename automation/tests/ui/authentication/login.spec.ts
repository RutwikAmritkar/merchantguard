import { expect, test } from "../../../fixtures/test.fixture.js";

test.describe("Authentication — Login & Logout @ui @auth", () => {
  test("AUTH-002: logs in with valid owned synthetic credentials @positive", async ({
    registeredCustomer,
    loginPage,
    accountsOverviewPage,
  }) => {
    await loginPage.goto();
    await loginPage.login(registeredCustomer.username, registeredCustomer.password);
    await expect(accountsOverviewPage.heading).toBeVisible();
    await expect(accountsOverviewPage.header.welcomeText).toContainText(
      registeredCustomer.firstName,
    );
  });

  test("AUTH-003: rejects invalid password on login page @smoke @negative", async ({
    registeredCustomer,
    loginPage,
  }) => {
    await loginPage.goto();
    await loginPage.login(registeredCustomer.username, "WrongPassword123!");
    await expect(loginPage.errorHeading).toBeVisible();
    await expect(loginPage.errorMessage).toBeVisible();
  });

  test("AUTH-004: rejects unknown synthetic username @smoke @negative", async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.login("nonexistent_mg_user_xyz", "BadPass123!");
    await expect(loginPage.errorHeading).toBeVisible();
    await expect(loginPage.errorMessage).toBeVisible();
  });

  test("AUTH-005: rejects missing login credentials @negative", async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.login("", "");
    await expect(loginPage.errorHeading).toBeVisible();
    await expect(loginPage.errorMessage).toContainText("Please enter a username and password");
  });

  test("AUTH-008: logs out and ends authenticated session @smoke @positive", async ({
    registeredCustomer,
    loginPage,
    accountsOverviewPage,
  }) => {
    await loginPage.goto();
    await loginPage.login(registeredCustomer.username, registeredCustomer.password);
    await expect(accountsOverviewPage.heading).toBeVisible();

    await accountsOverviewPage.logout();
    await expect(loginPage.loginButton).toBeVisible();
  });
});
