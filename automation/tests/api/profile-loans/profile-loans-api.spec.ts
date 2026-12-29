import { loadOwnedApiCustomer } from "../../../fixtures/auth.fixture.js";
import { expect, test } from "../../../fixtures/test.fixture.js";

test.describe("Customer Profile & Loan Requests API @api @profile @loan @regression", () => {
  test("API-PROF-001/002/003: updates customer profile via POST and verifies persistence @p1 @positive", async ({
    api,
  }) => {
    const owned = loadOwnedApiCustomer();
    const loginRes = await api.auth.login(owned.username, owned.password);
    const customer = loginRes.body;

    const newCity = "Gotham Sandbox";
    const updateRes = await api.customers.updateProfile(customer.id, {
      firstName: customer.firstName,
      lastName: customer.lastName,
      street: customer.address.street,
      city: newCity,
      state: customer.address.state,
      zipCode: customer.address.zipCode,
      phoneNumber: customer.phoneNumber,
      ssn: customer.ssn,
      username: owned.username,
      password: owned.password,
    });
    expect(updateRes.status).toBe(200);

    const refreshed = await api.customers.getCustomer(customer.id);
    expect(refreshed.status).toBe(200);
    expect(refreshed.body.address.city).toBe(newCity);
  });

  test("API-LOAN-001/002: submits loan request and validates response contract @p1 @contract @positive", async ({
    api,
  }) => {
    const owned = loadOwnedApiCustomer();
    const loginRes = await api.auth.login(owned.username, owned.password);
    const customerId = loginRes.body.id;
    const fundingId = (await api.customers.getAccounts(customerId)).body[0]!.id;

    const loanRes = await api.loans.requestLoan(customerId, "100.00", "20.00", fundingId);
    expect(loanRes.status).toBe(200);
    expect(typeof loanRes.body.approved).toBe("boolean");
    expect(loanRes.body.loanProviderName).toBeTruthy();
  });

  test("API-LOAN-004: rejects malformed loan amount @p1 @negative", async ({ api }) => {
    const owned = loadOwnedApiCustomer();
    const loginRes = await api.auth.login(owned.username, owned.password);
    const customerId = loginRes.body.id;
    const fundingId = (await api.customers.getAccounts(customerId)).body[0]!.id;

    const res = await api.loans.requestLoan(customerId, "not-a-number", "10.00", fundingId);
    expect(res.status).toBeGreaterThanOrEqual(400);
  });
});
