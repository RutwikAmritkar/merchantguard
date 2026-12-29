import { expect, test } from "../../../fixtures/advanced.fixture.js";
import { AccountsOverviewPage } from "../../../pages/accounts-overview.page.js";

test.describe("Network Interception & Monitoring @advanced @network @interception @live", () => {
  test("NET-001/002: monitors and validates overview XHR request to services_proxy @smoke @positive", async ({
    authenticatedPage,
    networkMonitor,
  }) => {
    const overview = new AccountsOverviewPage(authenticatedPage);
    const responsePromise = authenticatedPage.waitForResponse(
      (res) =>
        res.url().includes("/services_proxy/bank/customers/") &&
        res.url().endsWith("/accounts") &&
        res.request().method() === "GET",
    );

    await overview.goto();
    const res = await responsePromise;
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("application/json");

    const monitored = networkMonitor.getResponses("/services_proxy/bank/customers/");
    expect(monitored.length).toBeGreaterThan(0);
    expect(monitored[0]!.resourceType).toBe("xhr");
  });

  test("NET-005/006: intercepts read-only accounts XHR with route.continue() and cleans up @positive", async ({
    authenticatedPage,
    routeManager,
  }) => {
    const tracker = await routeManager.register(
      "**/services_proxy/bank/customers/*/accounts",
      async (route) => {
        await route.continue();
      },
    );

    const overview = new AccountsOverviewPage(authenticatedPage);
    await overview.goto();
    const ids = await overview.accountTable.getAccountIds();
    expect(ids.length).toBeGreaterThan(0);
    expect(tracker.getMatchCount()).toBeGreaterThanOrEqual(1);
  });
});
