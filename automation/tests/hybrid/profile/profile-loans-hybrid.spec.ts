import { expect, test } from "../../../fixtures/test.fixture.js";
import { LoginPage } from "../../../pages/login.page.js";
import { RequestLoanPage } from "../../../pages/request-loan.page.js";
import { UpdateProfilePage } from "../../../pages/update-profile.page.js";

test.describe("Hybrid Profile & Loan Consistency @hybrid @profile @loan", () => {
  test.fixme("HYB-PROF-001: updates profile via UI and verifies persistence via API @p1 @positive", async ({
    authenticatedPage,
    registeredCustomer,
    api,
  }) => {
    // Known ParaBank demo defect: updateprofile.htm displays 'Profile Updated'
    // without persisting street/city changes to GET /services/bank/customers/{id}.
    const profilePage = new UpdateProfilePage(authenticatedPage);
    await profilePage.goto();
    await profilePage.updateContactInfo({ street: "900 Hybrid Sync Ave", city: "Star City" });
    await expect(profilePage.updatedHeading).toBeVisible();

    const apiLogin = await api.auth.login(registeredCustomer.username, registeredCustomer.password);
    const apiCust = await api.customers.getCustomer(apiLogin.body.id);
    expect(apiCust.body.address.street).toBe("900 Hybrid Sync Ave");
  });

  test("HYB-PROF-002/003: updates profile via API and verifies persistence in UI and fresh BrowserContext @p1 @positive", async ({
    authenticatedPage,
    registeredCustomer,
    api,
    browser,
  }) => {
    const loginRes = await api.auth.login(registeredCustomer.username, registeredCustomer.password);
    const customer = loginRes.body;
    const newStreet = "900 Hybrid Sync Ave";
    const newCity = "Star City";

    const updateRes = await api.customers.updateProfile(customer.id, {
      firstName: customer.firstName,
      lastName: customer.lastName,
      street: newStreet,
      city: newCity,
      state: customer.address.state,
      zipCode: customer.address.zipCode,
      phoneNumber: customer.phoneNumber,
      ssn: customer.ssn,
      username: registeredCustomer.username,
      password: registeredCustomer.password,
    });
    expect(updateRes.status).toBe(200);

    const profilePage = new UpdateProfilePage(authenticatedPage);
    await profilePage.goto();
    await expect(profilePage.streetInput).toHaveValue(newStreet);
    await expect(profilePage.cityInput).toHaveValue(newCity);

    const freshCtx = await browser.newContext();
    try {
      const freshPage = await freshCtx.newPage();
      const login = new LoginPage(freshPage);
      await login.goto();
      await login.login(registeredCustomer.username, registeredCustomer.password);

      const freshProfile = new UpdateProfilePage(freshPage);
      await freshProfile.goto();
      await expect(freshProfile.streetInput).toHaveValue(newStreet);
      await expect(freshProfile.cityInput).toHaveValue(newCity);
    } finally {
      await freshCtx.close();
    }
  });

  test("HYB-LOAN-001: submits loan via UI and verifies account list consistency via API @p1 @positive", async ({
    authenticatedPage,
    registeredCustomer,
    api,
  }) => {
    const loanPage = new RequestLoanPage(authenticatedPage);
    await loanPage.goto();
    await loanPage.applyForLoan("100.00", "20.00");
    await expect(loanPage.processedHeading).toBeVisible();

    const statusText = (await loanPage.loanStatusCell.innerText()).trim();
    expect(["Approved", "Denied"]).toContain(statusText);

    const apiLogin = await api.auth.login(registeredCustomer.username, registeredCustomer.password);
    const accounts = (await api.customers.getAccounts(apiLogin.body.id)).body;
    expect(accounts.length).toBeGreaterThanOrEqual(1);
  });
});
