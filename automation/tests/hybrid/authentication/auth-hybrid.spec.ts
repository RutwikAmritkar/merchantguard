import {
  captureUiAuthState,
  createContextFromAuthState,
  getCustomerStorageStatePath,
  removeAuthStateFile,
} from "../../../auth/auth-state.manager.js";
import { registerIsolatedCustomer } from "../../../fixtures/auth.fixture.js";
import { expect, test } from "../../../fixtures/test.fixture.js";
import { AccountsOverviewPage } from "../../../pages/accounts-overview.page.js";
import { LoginPage } from "../../../pages/login.page.js";

test.describe("Hybrid Authentication & Session Isolation @hybrid @auth @session", () => {
  test("HYB-AUTH-001: authenticates via UI and verifies owned customer identity via REST API @smoke @p0 @positive", async ({
    authenticatedPage,
    registeredCustomer,
    api,
  }) => {
    const overview = new AccountsOverviewPage(authenticatedPage);
    await expect(overview.header.welcomeText).toContainText(registeredCustomer.firstName);

    const apiLogin = await api.auth.login(registeredCustomer.username, registeredCustomer.password);
    expect(apiLogin.status).toBe(200);
    expect(apiLogin.body.firstName).toBe(registeredCustomer.firstName);
    expect(apiLogin.body.lastName).toBe(registeredCustomer.lastName);
  });

  test("HYB-AUTH-002: captures storageState from UI login and reuses it in a fresh BrowserContext @storage-state @p0 @positive", async ({
    authenticatedPage,
    registeredCustomer,
    browser,
  }, testInfo) => {
    const statePath = getCustomerStorageStatePath(`hyb-auth-002-${testInfo.workerIndex}`);
    await captureUiAuthState(authenticatedPage, statePath);

    const reusedContext = await createContextFromAuthState(browser, statePath);
    try {
      const reusedPage = await reusedContext.newPage();
      const overview = new AccountsOverviewPage(reusedPage);
      await overview.goto();
      await expect(overview.heading).toBeVisible();
      await expect(overview.header.welcomeText).toContainText(registeredCustomer.firstName);
    } finally {
      await reusedContext.close();
      await removeAuthStateFile(statePath);
    }
  });

  test("HYB-AUTH-003: isolates two independent owned customer sessions across BrowserContexts @context-isolation @p1 @positive", async ({
    browser,
  }, testInfo) => {
    const custA = await registerIsolatedCustomer(browser, testInfo.workerIndex);
    const custB = await registerIsolatedCustomer(browser, testInfo.workerIndex);

    const ctxA = await browser.newContext();
    const ctxB = await browser.newContext();
    try {
      const pageA = await ctxA.newPage();
      const pageB = await ctxB.newPage();

      const loginA = new LoginPage(pageA);
      await loginA.goto();
      await loginA.login(custA.username, custA.password);

      const loginB = new LoginPage(pageB);
      await loginB.goto();
      await loginB.login(custB.username, custB.password);

      const overviewA = new AccountsOverviewPage(pageA);
      const overviewB = new AccountsOverviewPage(pageB);
      await expect(overviewA.header.welcomeText).toContainText(custA.firstName);
      await expect(overviewB.header.welcomeText).toContainText(custB.firstName);

      await ctxA.close();
      await overviewB.goto();
      await expect(overviewB.heading).toBeVisible();
    } finally {
      await ctxA.close().catch(() => undefined);
      await ctxB.close();
    }
  });

  test("HYB-AUTH-004: logout invalidates browser session and blocks protected navigation @p0 @negative", async ({
    authenticatedPage,
  }) => {
    const overview = new AccountsOverviewPage(authenticatedPage);
    await overview.logout();

    await authenticatedPage.goto("openaccount.htm");
    await expect(authenticatedPage.getByRole("button", { name: "Log In" })).toBeVisible();
  });
});
