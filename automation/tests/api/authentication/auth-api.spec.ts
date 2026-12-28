import { expectParaBankApiError } from "../../../assertions/index.js";
import { loadOwnedApiCustomer } from "../../../fixtures/auth.fixture.js";
import { expect, test } from "../../../fixtures/test.fixture.js";

test.describe("Authentication & Customer API @api @auth @customer @regression", () => {
  test("API-AUTH-001: authenticates owned synthetic customer and validates contract @p0 @contract @positive", async ({
    api,
  }) => {
    const owned = loadOwnedApiCustomer();
    const res = await api.auth.login(owned.username, owned.password);
    expect(res.status).toBe(200);
    expect(res.contentType).toContain("application/json");
    expect(res.body.firstName).toBe(owned.firstName);
  });

  test("API-AUTH-002: rejects incorrect password for owned customer with HTTP 400 @p0 @negative", async ({
    api,
  }) => {
    const owned = loadOwnedApiCustomer();
    const res = await api.auth.login(owned.username, "WrongPassword999!");
    expectParaBankApiError(res, 400, "Invalid username and/or password");
  });

  test("API-AUTH-003: rejects nonexistent synthetic username with HTTP 400 @p1 @negative", async ({
    api,
  }) => {
    const res = await api.auth.login("mg_nonexistent_api_user_xyz", "AnyPass123!");
    expectParaBankApiError(res, 400, "Invalid username and/or password");
  });

  test("API-AUTH-005: retrieves owned customer profile matching login identity @p0 @positive", async ({
    api,
  }) => {
    const owned = loadOwnedApiCustomer();
    const loginRes = await api.auth.login(owned.username, owned.password);
    expect(loginRes.status).toBe(200);

    const custRes = await api.customers.getCustomer(loginRes.body.id);
    expect(custRes.status).toBe(200);
    expect(custRes.body.id).toBe(loginRes.body.id);
    expect(custRes.body.firstName).toBe(loginRes.body.firstName);
  });
});
