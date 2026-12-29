import { devices } from "@playwright/test";
import { expect, test } from "../../../fixtures/advanced.fixture.js";
import { AccountsOverviewPage } from "../../../pages/accounts-overview.page.js";
import { LoginPage } from "../../../pages/login.page.js";
import { RegistrationPage } from "../../../pages/registration.page.js";
import { TransferFundsPage } from "../../../pages/transfer-funds.page.js";

test.describe("Responsive & Device Emulation @advanced @responsive", () => {
  test("RESP-001: Login controls remain visible at Desktop (1440x900) and Mobile (390x844) @smoke", async ({
    loginPage,
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await loginPage.goto();
    await expect(loginPage.usernameInput).toBeVisible();
    await expect(loginPage.loginButton).toBeVisible();

    await page.setViewportSize({ width: 390, height: 844 });
    await expect(loginPage.usernameInput).toBeVisible();
    await expect(loginPage.loginButton).toBeVisible();
  });

  test("RESP-002: Registration form fields remain usable under iPhone 13 device emulation @mobile", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      ...devices["iPhone 13"],
    });
    try {
      const page = await context.newPage();
      const regPage = new RegistrationPage(page);
      await regPage.goto();
      await expect(regPage.firstNameInput).toBeVisible();
      await expect(regPage.registerButton).toBeVisible();
    } finally {
      await context.close();
    }
  });

  test("RESP-003: Evaluates Accounts Overview layout and overflow at Laptop (1280x720) and Mobile (390x844)", async ({
    authenticatedPage,
  }, testInfo) => {
    const overview = new AccountsOverviewPage(authenticatedPage);
    await authenticatedPage.setViewportSize({ width: 1280, height: 720 });
    await overview.goto();
    await overview.accountTable.getAccountIds();

    const laptopOverflow = await authenticatedPage.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );

    await authenticatedPage.setViewportSize({ width: 390, height: 844 });
    const mobileOverflow = await authenticatedPage.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );

    await testInfo.attach("responsive-overflow-metrics.json", {
      body: JSON.stringify({ laptopOverflow, mobileOverflow }, null, 2),
      contentType: "application/json",
    });

    expect(laptopOverflow).toBe(false);
    await expect(overview.heading).toBeVisible();
  });

  test("RESP-004: Verifies navigation and Transfer Funds form at Tablet (768x1024) @tablet", async ({
    authenticatedPage,
  }) => {
    await authenticatedPage.setViewportSize({ width: 768, height: 1024 });
    const overview = new AccountsOverviewPage(authenticatedPage);
    await overview.goto();
    await overview.accountServices.navigateTo("Transfer Funds");

    const transferPage = new TransferFundsPage(authenticatedPage);
    await expect(transferPage.heading).toBeVisible();
    await expect(transferPage.transferButton).toBeVisible();
  });
});

void LoginPage;
