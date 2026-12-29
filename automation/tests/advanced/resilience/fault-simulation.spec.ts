import { expect, test } from "../../../fixtures/advanced.fixture.js";
import { AccountsOverviewPage } from "../../../pages/accounts-overview.page.js";
import { TransferFundsPage } from "../../../pages/transfer-funds.page.js";
import { dollarsToCents } from "../../../utils/financial.js";

test.describe("Fault Simulation & Resilience @advanced @resilience @controlled", () => {
  test("RES-001: aborts accounts XHR and records network-level requestfailed event @negative", async ({
    authenticatedPage,
    routeManager,
    networkMonitor,
    page,
  }) => {
    await routeManager.register("**/services_proxy/bank/customers/*/accounts", async (route) => {
      await route.abort("failed");
    });

    const overview = new AccountsOverviewPage(authenticatedPage);
    await overview.goto();
    await expect(page.locator("#showError")).toBeVisible();
    await expect(overview.accountTable.table.locator("tbody tr td a")).toHaveCount(0);

    const failed = networkMonitor.getFailedRequests();
    expect(failed.some((f) => f.sanitizedUrl.includes("/services_proxy/bank/customers/"))).toBe(
      true,
    );
  });

  test("RES-003: simulates controlled 500ms latency on read-only accounts XHR @positive", async ({
    authenticatedPage,
    routeManager,
  }) => {
    await routeManager.register("**/services_proxy/bank/customers/*/accounts", async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 500));
      await route.continue();
    });

    const overview = new AccountsOverviewPage(authenticatedPage);
    await overview.goto();
    const ids = await overview.accountTable.getAccountIds();
    expect(ids.length).toBeGreaterThan(0);
  });

  test("RES-004: simulates browser offline mode and recovers after restoring connectivity @positive", async ({
    authenticatedPage,
    context,
  }) => {
    const overview = new AccountsOverviewPage(authenticatedPage);
    await context.setOffline(true);
    try {
      await expect(overview.goto()).rejects.toThrow();
    } finally {
      await context.setOffline(false);
    }

    await overview.goto();
    await expect(overview.heading).toBeVisible();
  });

  test("RES-005: aborts transfer mutation before server forwarding and preserves backend balance @smoke @negative", async ({
    authenticatedPage,
    provisionedAccountPair,
    routeManager,
    api,
    page,
  }) => {
    const tracker = await routeManager.register(
      "**/services_proxy/bank/transfer*",
      async (route) => {
        await route.abort("connectionreset");
      },
    );

    const transferPage = new TransferFundsPage(authenticatedPage);
    await transferPage.goto();
    await transferPage.fromAccountSelect.locator("option").first().waitFor({ state: "attached" });
    await transferPage.amountInput.fill("25.00");
    await transferPage.fromAccountSelect.selectOption(
      String(provisionedAccountPair.sourceAccountId),
    );
    await transferPage.toAccountSelect.selectOption(String(provisionedAccountPair.destAccountId));
    await transferPage.transferButton.click();

    await expect(page.locator("#showError")).toBeVisible();
    expect(tracker.getMatchCount()).toBe(1);

    const apiSrcAfter = dollarsToCents(
      (await api.accounts.getAccount(provisionedAccountPair.sourceAccountId)).body.balance,
    );
    expect(apiSrcAfter).toBe(provisionedAccountPair.sourceInitialCents);
  });
});
