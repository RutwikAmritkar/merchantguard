import { test as base, expect, Page } from "@playwright/test";
import { executionConfig } from "../config/execution-config.js";
import { ResourceRegistry } from "../lifecycle/resource-registry.js";
import { AccountDetailsPage } from "../pages/account-details.page.js";
import { AccountsOverviewPage } from "../pages/accounts-overview.page.js";
import { BillPayPage } from "../pages/bill-pay.page.js";
import { FindTransactionsPage } from "../pages/find-transactions.page.js";
import { LoginPage } from "../pages/login.page.js";
import { OpenAccountPage } from "../pages/open-account.page.js";
import { RegistrationPage } from "../pages/registration.page.js";
import { RequestLoanPage } from "../pages/request-loan.page.js";
import { TransferFundsPage } from "../pages/transfer-funds.page.js";
import { UpdateProfilePage } from "../pages/update-profile.page.js";
import { SyntheticCustomer } from "../test-data/factories/index.js";
import { formatDiagnosticLog } from "../utils/logger.js";
import { ParaBankApiClients, createApiClients } from "./api.fixture.js";
import { registerIsolatedCustomer } from "./auth.fixture.js";
import {
  ProvisionedAccountPair,
  provisionOwnedAccountPairViaApi,
} from "../test-data/provisioning/index.js";

export interface ParaBankFixtures {
  loginPage: LoginPage;
  registrationPage: RegistrationPage;
  accountsOverviewPage: AccountsOverviewPage;
  accountDetailsPage: AccountDetailsPage;
  openAccountPage: OpenAccountPage;
  transferFundsPage: TransferFundsPage;
  billPayPage: BillPayPage;
  findTransactionsPage: FindTransactionsPage;
  updateProfilePage: UpdateProfilePage;
  requestLoanPage: RequestLoanPage;
  api: ParaBankApiClients;
  registeredCustomer: SyntheticCustomer;
  authenticatedPage: Page;
  provisionedAccountPair: ProvisionedAccountPair;
  resourceRegistry: ResourceRegistry;
}

export const test = base.extend<ParaBankFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  registrationPage: async ({ page }, use) => {
    await use(new RegistrationPage(page));
  },

  accountsOverviewPage: async ({ page }, use) => {
    await use(new AccountsOverviewPage(page));
  },

  accountDetailsPage: async ({ page }, use) => {
    await use(new AccountDetailsPage(page));
  },

  openAccountPage: async ({ page }, use) => {
    await use(new OpenAccountPage(page));
  },

  transferFundsPage: async ({ page }, use) => {
    await use(new TransferFundsPage(page));
  },

  billPayPage: async ({ page }, use) => {
    await use(new BillPayPage(page));
  },

  findTransactionsPage: async ({ page }, use) => {
    await use(new FindTransactionsPage(page));
  },

  updateProfilePage: async ({ page }, use) => {
    await use(new UpdateProfilePage(page));
  },

  requestLoanPage: async ({ page }, use) => {
    await use(new RequestLoanPage(page));
  },

  api: async ({ playwright }, use) => {
    const apiContext = await playwright.request.newContext({
      baseURL: executionConfig.apiBaseUrl,
    });
    try {
      await use(createApiClients(apiContext));
    } finally {
      await apiContext.dispose();
    }
  },

  registeredCustomer: async ({ browser, resourceRegistry }, use, testInfo) => {
    const customer = await registerIsolatedCustomer(browser, testInfo.workerIndex);
    resourceRegistry.register({
      type: "customer",
      id: customer.username,
      cleanupEligible: false,
      cleanupOrder: 1,
    });
    await use(customer);
  },

  authenticatedPage: async ({ page, registeredCustomer }, use) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.login(registeredCustomer.username, registeredCustomer.password);
    await page.getByRole("heading", { name: "Accounts Overview" }).waitFor({ state: "visible" });
    await use(page);
  },

  provisionedAccountPair: async ({ api, registeredCustomer, resourceRegistry }, use) => {
    const pair = await provisionOwnedAccountPairViaApi(api, registeredCustomer, resourceRegistry);
    await use(pair);
  },

  resourceRegistry: async ({}, use, testInfo) => {
    const registry = new ResourceRegistry(testInfo.testId);
    try {
      await use(registry);
    } finally {
      const report = await registry.cleanupAll();
      if (report.attempted > 0) {
        await testInfo.attach("resource-cleanup-report.json", {
          body: JSON.stringify(report, null, 2),
          contentType: "application/json",
        });
      }
      if (testInfo.status !== testInfo.expectedStatus) {
        await testInfo.attach("diagnostic-summary.json", {
          body: formatDiagnosticLog({
            executionId: testInfo.project.name,
            testId: testInfo.testId,
            workerIndex: testInfo.workerIndex,
            operation: testInfo.title,
            errorCategory: testInfo.error?.message,
          }),
          contentType: "application/json",
        });
      }
    }
  },
});

export { expect };
