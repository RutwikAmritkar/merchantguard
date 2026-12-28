import { expect, test } from "../../../fixtures/test.fixture.js";

test.describe("Customer Profile Management @ui @profile", () => {
  test("PROF-001/002/003: updates synthetic contact info and verifies persistence @positive", async ({
    registeredCustomer,
    loginPage,
    accountsOverviewPage,
    updateProfilePage,
  }) => {
    await loginPage.goto();
    await loginPage.login(registeredCustomer.username, registeredCustomer.password);
    await expect(accountsOverviewPage.heading).toBeVisible();

    await updateProfilePage.goto();
    await expect(updateProfilePage.firstNameInput).toHaveValue(registeredCustomer.firstName);

    const newStreet = "742 Evergreen Sandbox Blvd";
    const newCity = "Metropolis";
    await updateProfilePage.updateContactInfo({ street: newStreet, city: newCity });
    await expect(updateProfilePage.updatedHeading).toBeVisible();

    await accountsOverviewPage.goto();
    await updateProfilePage.goto();
    await expect(updateProfilePage.streetInput).toHaveValue(newStreet);
    await expect(updateProfilePage.cityInput).toHaveValue(newCity);
  });

  test("PROF-004: validates missing required street field @negative", async ({
    registeredCustomer,
    loginPage,
    accountsOverviewPage,
    updateProfilePage,
    page,
  }) => {
    await loginPage.goto();
    await loginPage.login(registeredCustomer.username, registeredCustomer.password);
    await expect(accountsOverviewPage.heading).toBeVisible();

    await updateProfilePage.goto();
    await updateProfilePage.updateContactInfo({ street: "" });
    await expect(page.locator("#street-error")).toBeVisible();
  });
});
