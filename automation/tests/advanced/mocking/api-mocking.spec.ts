import {
  MOCK_ACCOUNTS_EMPTY,
  MOCK_ACCOUNTS_SUCCESS,
  MOCK_MALFORMED_JSON,
} from "../../../../test-assets/mocks/accounts.mock.js";
import { expect, test } from "../../../fixtures/advanced.fixture.js";
import { AccountsOverviewPage } from "../../../pages/accounts-overview.page.js";

test.describe("API & HTTP Response Mocking @advanced @network @mocked", () => {
  test("MOCK-001: fulfills accounts XHR with deterministic synthetic mock data @smoke @positive", async ({
    authenticatedPage,
    routeManager,
  }) => {
    const tracker = await routeManager.register(
      "**/services_proxy/bank/customers/*/accounts",
      async (route) => {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify(MOCK_ACCOUNTS_SUCCESS),
        });
      },
    );

    const overview = new AccountsOverviewPage(authenticatedPage);
    await overview.goto();
    await expect(overview.accountTable.rowByAccountId("90001")).toBeVisible();
    await expect(overview.accountTable.rowByAccountId("90002")).toBeVisible();
    expect(await overview.getAccountBalance("90001")).toBe(125075);
    expect(tracker.getMatchCount()).toBe(1);
  });

  test("MOCK-002: renders empty account table gracefully when API returns empty array @positive", async ({
    authenticatedPage,
    routeManager,
  }) => {
    await routeManager.register("**/services_proxy/bank/customers/*/accounts", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(MOCK_ACCOUNTS_EMPTY),
      });
    });

    const overview = new AccountsOverviewPage(authenticatedPage);
    await overview.goto();
    await expect(overview.heading).toBeVisible();
    await expect(overview.accountTable.table.locator("tbody tr td a")).toHaveCount(0);
  });

  test("MOCK-003: displays error state on HTTP 500 without false success @negative", async ({
    authenticatedPage,
    routeManager,
    page,
  }) => {
    await routeManager.register("**/services_proxy/bank/customers/*/accounts", async (route) => {
      await route.fulfill({
        status: 500,
        contentType: "text/plain",
        body: "Simulated Internal Server Error",
      });
    });

    const overview = new AccountsOverviewPage(authenticatedPage);
    await overview.goto();
    await expect(page.locator("#showError")).toBeVisible();
  });

  test("MOCK-004: does not render account rows when API returns malformed JSON @negative", async ({
    authenticatedPage,
    routeManager,
  }) => {
    await routeManager.register("**/services_proxy/bank/customers/*/accounts", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: MOCK_MALFORMED_JSON,
      });
    });

    const overview = new AccountsOverviewPage(authenticatedPage);
    await overview.goto();
    await expect(overview.accountTable.table.locator("tbody tr td a")).toHaveCount(0);
  });

  test("MOCK-005: modifies live read-only response via route.fetch() @positive", async ({
    authenticatedPage,
    routeManager,
  }) => {
    await routeManager.register("**/services_proxy/bank/customers/*/accounts", async (route) => {
      const response = await route.fetch();
      const json = (await response.json()) as Array<{
        id: number;
        customerId: number;
        type: string;
        balance: number;
      }>;
      const modified = json.map((acct) => ({ ...acct, balance: 777.77 }));
      await route.fulfill({ response, json: modified });
    });

    const overview = new AccountsOverviewPage(authenticatedPage);
    await overview.goto();
    const ids = await overview.accountTable.getAccountIds();
    expect(await overview.getAccountBalance(ids[0]!)).toBe(77777);
  });
});
