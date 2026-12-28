import { expect, test } from "@playwright/test";
import { MOCK_ACCOUNTS_SUCCESS } from "../../../test-assets/mocks/accounts.mock.js";
import {
  ParaBankAccountSchema,
  ParaBankAccountsListSchema,
  ParaBankCustomerSchema,
  ParaBankTransactionSchema,
  assertValidSchema,
} from "../../api/schemas/index.js";
import { expectThreeWayTransferReconciliation } from "../../assertions/cross-layer.assertions.js";
import { getCustomerStorageStatePath } from "../../auth/auth-state.manager.js";
import { normalizeBaseUrl, parseAutomationEnvironment } from "../../config/environment.js";
import { ResourceRegistry } from "../../lifecycle/resource-registry.js";
import { sanitizeHarObject } from "../../network/har/har-sanitizer.js";
import { CustomerDataFactory } from "../../test-data/factories/index.js";
import {
  centsToDollars,
  dollarsToCents,
  expectedBillPayBalanceCents,
  expectedCreditBalanceCents,
  expectedDebitBalanceCents,
  formatParaBankDate,
} from "../../utils/financial.js";
import { maskSensitiveData, redactUrlCredentials } from "../../utils/logger.js";

test.describe("ParaBank Framework Offline Utilities @framework", () => {
  test("normalizes ParaBank URLs and rejects unsafe non-ParaBank targets", () => {
    expect(normalizeBaseUrl("https://parabank.parasoft.com/parabank", "/parabank/")).toBe(
      "https://parabank.parasoft.com/parabank/",
    );

    const valid = parseAutomationEnvironment({
      TARGET_ENV: "public-demo",
      BASE_URL: "https://parabank.parasoft.com/parabank/",
      API_BASE_URL: "https://parabank.parasoft.com/parabank/services/bank/",
      WORKERS: "2",
    });
    expect(valid.WORKERS).toBe(2);

    expect(() =>
      parseAutomationEnvironment({
        BASE_URL: "https://unapproved-bank.example.com/parabank/",
      }),
    ).toThrow(/Unsafe target host/);

    expect(() =>
      parseAutomationEnvironment({
        SHARD_INDEX: "3",
        SHARD_TOTAL: "2",
      }),
    ).toThrow(/SHARD_INDEX \(3\) cannot exceed SHARD_TOTAL \(2\)/);

    const ciEnv = parseAutomationEnvironment({
      GITHUB_RUN_ID: "987654",
      SHARD_INDEX: "1",
      SHARD_TOTAL: "2",
    });
    expect(ciEnv.EXECUTION_ID).toBe("987654");
  });

  test("computes exact integer-cents balances and formats ParaBank dates", () => {
    expect(dollarsToCents("$515.50")).toBe(51550);
    expect(dollarsToCents(100.1 + 0.2)).toBe(10030);
    expect(centsToDollars(51550)).toBe("$515.50");
    expect(expectedDebitBalanceCents(51550, 10000)).toBe(41550);
    expect(expectedCreditBalanceCents(10000, 10000)).toBe(20000);
    expect(expectedBillPayBalanceCents(50000, 12525)).toBe(37475);
    expect(formatParaBankDate(new Date(2026, 11, 26))).toBe("12-26-2026");
  });

  test("generates collision-resistant synthetic customers with fictional SSNs", () => {
    const c1 = CustomerDataFactory.build({}, 0);
    const c2 = CustomerDataFactory.build({}, 1);
    expect(c1.username).not.toBe(c2.username);
    expect(c1.ssn).toMatch(/^000-00-\d{4}$/);

    const seeded1 = CustomerDataFactory.build({ username: "fixed_user" }, 0, 12345);
    const seeded2 = CustomerDataFactory.build({ username: "fixed_user" }, 0, 12345);
    expect(seeded1.firstName).toBe(seeded2.firstName);
  });

  test("masks sensitive keys and URL credentials in diagnostic logs", () => {
    const masked = maskSensitiveData({
      username: "mg_test",
      password: "secret-password",
      headers: { cookie: "JSESSIONID=123" },
    }) as Record<string, unknown>;

    expect(masked.password).toBe("[MASKED]");
    expect((masked.headers as Record<string, unknown>).cookie).toBe("[MASKED]");

    expect(
      redactUrlCredentials(
        "https://parabank.parasoft.com/parabank/services/bank/login/alex/pass123",
      ),
    ).toBe("https://parabank.parasoft.com/parabank/services/bank/login/[MASKED]/[MASKED]");
    expect(redactUrlCredentials("customers/update/1?firstName=A&password=secret")).toBe(
      "customers/update/1?firstName=A&password=[MASKED]",
    );
  });

  test("executes resource cleanup in priority order", async () => {
    const order: string[] = [];
    const registry = new ResourceRegistry("test-1");
    registry.register({
      type: "customer",
      id: "c-1",
      cleanupEligible: true,
      cleanupOrder: 20,
      cleanupAction: async () => {
        order.push("customer");
      },
    });
    registry.register({
      type: "account",
      id: "a-1",
      cleanupEligible: true,
      cleanupOrder: 10,
      cleanupAction: async () => {
        order.push("account");
      },
    });

    const report = await registry.cleanupAll();
    expect(order).toEqual(["account", "customer"]);
    expect(report.succeeded).toBe(2);
  });

  test("validates ParaBank Zod schemas and rejects invalid payloads", () => {
    const customer = assertValidSchema(
      ParaBankCustomerSchema,
      {
        id: 12212,
        firstName: "John",
        lastName: "Smith",
        address: { street: "1431 Main St", city: "Beverly Hills", state: "CA", zipCode: "90210" },
        phoneNumber: "310-447-4121",
        ssn: "622-11-9999",
      },
      "customer",
    );
    expect(customer.id).toBe(12212);

    expect(() => assertValidSchema(ParaBankCustomerSchema, { id: "bad" }, "bad customer")).toThrow(
      /ParaBank contract validation failed/,
    );
    expect(() =>
      assertValidSchema(
        ParaBankAccountSchema,
        { id: 1, customerId: 1, type: "CRYPTO", balance: 10 },
        "invalid account type",
      ),
    ).toThrow(/ParaBank contract validation failed/);
    expect(() =>
      assertValidSchema(
        ParaBankTransactionSchema,
        { id: 1, accountId: 1, type: "Refund", date: 123, amount: 10, description: "x" },
        "invalid txn type",
      ),
    ).toThrow(/ParaBank contract validation failed/);
  });

  test("generates safe storageState paths and validates three-way reconciliation", () => {
    const safePath = getCustomerStorageStatePath("hyb-auth-002");
    expect(safePath).toMatch(/playwright[\\/]\.auth[\\/]hyb-auth-002\.json$/);
    expect(() => getCustomerStorageStatePath("...")).not.toThrow();

    expectThreeWayTransferReconciliation({
      sourceAccountId: "1001",
      destAccountId: "1002",
      sourceBeforeCents: 50000,
      destBeforeCents: 10000,
      transferAmountCents: 12550,
      uiSourceAfterCents: 37450,
      uiDestAfterCents: 22550,
      apiSourceAfterCents: 37450,
      apiDestAfterCents: 22550,
    });
  });

  test("sanitizes HAR entries and validates mock account fixtures", () => {
    const validated = assertValidSchema(
      ParaBankAccountsListSchema,
      MOCK_ACCOUNTS_SUCCESS,
      "mock accounts",
    );
    expect(validated).toHaveLength(2);

    const sanitized = sanitizeHarObject({
      log: {
        entries: [
          {
            request: {
              method: "GET",
              url: "https://parabank.parasoft.com/parabank/services/bank/login/alex/secretPass",
              headers: [{ name: "Cookie", value: "JSESSIONID=abc123" }],
              cookies: [{ name: "JSESSIONID", value: "abc123" }],
            },
            response: {
              status: 200,
              headers: [{ name: "Set-Cookie", value: "JSESSIONID=xyz" }],
              cookies: [{ name: "JSESSIONID", value: "xyz" }],
            },
          },
        ],
      },
    });

    const entry = sanitized.log.entries[0]!;
    expect(entry.request.url).toContain("login/[MASKED]/[MASKED]");
    expect(entry.request.cookies).toHaveLength(0);
    expect(entry.request.headers?.[0]?.value).toBe("[REDACTED]");
    expect(entry.response.headers?.[0]?.value).toBe("[REDACTED]");
  });
});
