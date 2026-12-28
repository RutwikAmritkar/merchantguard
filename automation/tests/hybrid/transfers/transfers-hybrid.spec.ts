import { expectThreeWayTransferReconciliation } from "../../../assertions/cross-layer.assertions.js";
import { expect, test } from "../../../fixtures/test.fixture.js";
import { AccountsOverviewPage } from "../../../pages/accounts-overview.page.js";
import { LoginPage } from "../../../pages/login.page.js";
import { TransferFundsPage } from "../../../pages/transfer-funds.page.js";
import { dollarsToCents } from "../../../utils/financial.js";

test.describe("Hybrid Fund Transfers & Three-Way Reconciliation @hybrid @transfer @financial", () => {
  test("HYB-TRF-001/003: provisions accounts via API, transfers via UI, and verifies 3-way reconciliation + txns @smoke @p0 @positive", async ({
    authenticatedPage,
    provisionedAccountPair,
    api,
  }) => {
    const srcId = String(provisionedAccountPair.sourceAccountId);
    const dstId = String(provisionedAccountPair.destAccountId);
    const transferAmountCents = dollarsToCents("35.00");

    const transferPage = new TransferFundsPage(authenticatedPage);
    await transferPage.goto();
    await transferPage.transferFunds("35.00", srcId, dstId);

    const overview = new AccountsOverviewPage(authenticatedPage);
    await overview.goto();
    const uiSrcAfter = await overview.getAccountBalance(srcId);
    const uiDstAfter = await overview.getAccountBalance(dstId);

    const apiSrcAfter = dollarsToCents(
      (await api.accounts.getAccount(provisionedAccountPair.sourceAccountId)).body.balance,
    );
    const apiDstAfter = dollarsToCents(
      (await api.accounts.getAccount(provisionedAccountPair.destAccountId)).body.balance,
    );

    expectThreeWayTransferReconciliation({
      sourceAccountId: srcId,
      destAccountId: dstId,
      sourceBeforeCents: provisionedAccountPair.sourceInitialCents,
      destBeforeCents: provisionedAccountPair.destInitialCents,
      transferAmountCents,
      uiSourceAfterCents: uiSrcAfter,
      uiDestAfterCents: uiDstAfter,
      apiSourceAfterCents: apiSrcAfter,
      apiDestAfterCents: apiDstAfter,
    });

    const destTxns = await api.transactions.getAccountTransactions(
      provisionedAccountPair.destAccountId,
    );
    expect(
      destTxns.body.some((t) => t.type === "Credit" && dollarsToCents(t.amount) === 3500),
    ).toBe(true);
  });

  test("HYB-TRF-002/004: transfers decimal amount ($14.85) via API and verifies 3-way reconciliation in UI @p0 @positive", async ({
    authenticatedPage,
    provisionedAccountPair,
    api,
  }) => {
    const transferRes = await api.transfers.transfer(
      provisionedAccountPair.sourceAccountId,
      provisionedAccountPair.destAccountId,
      "14.85",
    );
    expect(transferRes.status).toBe(200);

    const overview = new AccountsOverviewPage(authenticatedPage);
    await overview.goto();
    const uiSrcAfter = await overview.getAccountBalance(
      String(provisionedAccountPair.sourceAccountId),
    );
    const uiDstAfter = await overview.getAccountBalance(
      String(provisionedAccountPair.destAccountId),
    );

    const apiSrcAfter = dollarsToCents(
      (await api.accounts.getAccount(provisionedAccountPair.sourceAccountId)).body.balance,
    );
    const apiDstAfter = dollarsToCents(
      (await api.accounts.getAccount(provisionedAccountPair.destAccountId)).body.balance,
    );

    expectThreeWayTransferReconciliation({
      sourceAccountId: provisionedAccountPair.sourceAccountId,
      destAccountId: provisionedAccountPair.destAccountId,
      sourceBeforeCents: provisionedAccountPair.sourceInitialCents,
      destBeforeCents: provisionedAccountPair.destInitialCents,
      transferAmountCents: dollarsToCents("14.85"),
      uiSourceAfterCents: uiSrcAfter,
      uiDestAfterCents: uiDstAfter,
      apiSourceAfterCents: apiSrcAfter,
      apiDestAfterCents: apiDstAfter,
    });
  });

  test("HYB-TRF-006: verifies transferred balances persist in a fresh authenticated BrowserContext @p1 @positive", async ({
    authenticatedPage,
    registeredCustomer,
    provisionedAccountPair,
    browser,
    api,
  }) => {
    const srcId = String(provisionedAccountPair.sourceAccountId);
    const dstId = String(provisionedAccountPair.destAccountId);

    const transferPage = new TransferFundsPage(authenticatedPage);
    await transferPage.goto();
    await transferPage.transferFunds("20.00", srcId, dstId);

    const freshContext = await browser.newContext();
    try {
      const freshPage = await freshContext.newPage();
      const login = new LoginPage(freshPage);
      await login.goto();
      await login.login(registeredCustomer.username, registeredCustomer.password);

      const freshOverview = new AccountsOverviewPage(freshPage);
      const uiSrcAfter = await freshOverview.getAccountBalance(srcId);
      const uiDstAfter = await freshOverview.getAccountBalance(dstId);

      const apiSrcAfter = dollarsToCents(
        (await api.accounts.getAccount(provisionedAccountPair.sourceAccountId)).body.balance,
      );
      const apiDstAfter = dollarsToCents(
        (await api.accounts.getAccount(provisionedAccountPair.destAccountId)).body.balance,
      );

      expectThreeWayTransferReconciliation({
        sourceAccountId: srcId,
        destAccountId: dstId,
        sourceBeforeCents: provisionedAccountPair.sourceInitialCents,
        destBeforeCents: provisionedAccountPair.destInitialCents,
        transferAmountCents: dollarsToCents("20.00"),
        uiSourceAfterCents: uiSrcAfter,
        uiDestAfterCents: uiDstAfter,
        apiSourceAfterCents: apiSrcAfter,
        apiDestAfterCents: apiDstAfter,
      });
    } finally {
      await freshContext.close();
    }
  });
});
