import fs from "node:fs";
import path from "node:path";
import { expectParaBankApiError } from "../../assertions/index.js";
import { AUTH_DIR } from "../../config/constants.js";
import { expect, test } from "../../fixtures/test.fixture.js";

interface ProvisionedApiCustomer {
  username: string;
  password: string;
  firstName: string;
}

function loadOwnedCustomer(): ProvisionedApiCustomer {
  const filePath = path.join(AUTH_DIR, "api-customer.json");
  return JSON.parse(fs.readFileSync(filePath, "utf8")) as ProvisionedApiCustomer;
}

test.describe("ParaBank API Smoke Suite @smoke @api", () => {
  test("authenticates owned synthetic customer via REST API and validates JSON schema @auth @positive", async ({
    api,
  }) => {
    const owned = loadOwnedCustomer();
    const res = await api.auth.login(owned.username, owned.password);
    expect(res.status).toBe(200);
    expect(res.body.id).toBeGreaterThan(0);
    expect(res.body.firstName).toBe(owned.firstName);
  });

  test("rejects invalid credentials with HTTP 400 text/plain error @auth @negative", async ({
    api,
  }) => {
    const res = await api.auth.login("invalid_mg_user_xyz", "wrong_pass_123");
    expectParaBankApiError(res, 400, "Invalid username and/or password");
  });

  test("retrieves owned customer accounts and validates account contract @account @positive", async ({
    api,
  }) => {
    const owned = loadOwnedCustomer();
    const loginRes = await api.auth.login(owned.username, owned.password);
    expect(loginRes.status).toBe(200);

    const accountsRes = await api.customers.getAccounts(loginRes.body.id);
    expect(accountsRes.status).toBe(200);
    expect(accountsRes.body.length).toBeGreaterThan(0);
    expect(accountsRes.body[0]!.customerId).toBe(loginRes.body.id);
  });
});
