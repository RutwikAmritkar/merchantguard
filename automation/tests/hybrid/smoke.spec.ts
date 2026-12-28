import { expect, test } from "../../fixtures/test.fixture.js";

test.describe("ParaBank Hybrid UI + API Smoke Suite @smoke @hybrid", () => {
  test("registers synthetic customer via UI and verifies account persistence via REST API @positive", async ({
    registeredCustomer,
    api,
  }) => {
    const loginRes = await api.auth.login(registeredCustomer.username, registeredCustomer.password);
    expect(loginRes.status).toBe(200);
    expect(loginRes.body.firstName).toBe(registeredCustomer.firstName);

    const accountsRes = await api.customers.getAccounts(loginRes.body.id);
    expect(accountsRes.status).toBe(200);
    expect(accountsRes.body.length).toBeGreaterThan(0);
  });
});
