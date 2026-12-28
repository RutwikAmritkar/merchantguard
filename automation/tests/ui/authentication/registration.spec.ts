import { expect, test } from "../../../fixtures/test.fixture.js";
import { CustomerDataFactory } from "../../../test-data/factories/index.js";

test.describe("Authentication — Customer Registration @ui @auth", () => {
  test("AUTH-001: registers a new synthetic customer and accesses Account Services @smoke @positive", async ({
    registrationPage,
    accountsOverviewPage,
    resourceRegistry,
    page,
  }, testInfo) => {
    const customer = CustomerDataFactory.build({}, testInfo.workerIndex);
    resourceRegistry.register({
      type: "customer",
      id: customer.username,
      cleanupEligible: false,
      cleanupOrder: 1,
    });

    await registrationPage.goto();
    await registrationPage.registerCustomer(customer);
    await expect(registrationPage.successHeading).toContainText(`Welcome ${customer.username}`);
    await expect(accountsOverviewPage.header.welcomeText).toContainText(customer.firstName);

    await accountsOverviewPage.accountServices.navigateTo("Accounts Overview");
    await expect(page).toHaveURL(/overview\.htm/);
  });

  test("AUTH-006: rejects registration with duplicate owned username @negative", async ({
    registeredCustomer,
    registrationPage,
    page,
  }) => {
    const duplicate = CustomerDataFactory.build({ username: registeredCustomer.username });
    await registrationPage.goto();
    await registrationPage.registerCustomer(duplicate);
    await expect(page.locator('[id="customer.username.errors"]')).toContainText(
      "This username already exists",
    );
  });

  test("AUTH-007: rejects registration when password confirmation mismatches @negative", async ({
    registrationPage,
    page,
  }) => {
    const customer = CustomerDataFactory.build();
    await registrationPage.goto();
    await registrationPage.firstNameInput.fill(customer.firstName);
    await registrationPage.lastNameInput.fill(customer.lastName);
    await registrationPage.streetInput.fill(customer.street);
    await registrationPage.cityInput.fill(customer.city);
    await registrationPage.stateInput.fill(customer.state);
    await registrationPage.zipCodeInput.fill(customer.zipCode);
    await registrationPage.phoneInput.fill(customer.phoneNumber);
    await registrationPage.ssnInput.fill(customer.ssn);
    await registrationPage.usernameInput.fill(customer.username);
    await registrationPage.passwordInput.fill(customer.password);
    await registrationPage.confirmPasswordInput.fill("Mismatch999!");
    await registrationPage.registerButton.click();

    await expect(page.locator('[id="repeatedPassword.errors"]')).toContainText(
      "Passwords did not match",
    );
  });
});
