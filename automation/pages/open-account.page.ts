import { Locator, Page } from "@playwright/test";
import { PARABANK_ROUTES } from "../config/constants.js";

export class OpenAccountPage {
  readonly heading: Locator;
  readonly accountTypeSelect: Locator;
  readonly fromAccountSelect: Locator;
  readonly openAccountButton: Locator;
  readonly openedHeading: Locator;
  readonly newAccountIdLink: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole("heading", { name: "Open New Account" });
    this.accountTypeSelect = page.locator("#type");
    this.fromAccountSelect = page.locator("#fromAccountId");
    this.openAccountButton = page.getByRole("button", { name: "Open New Account" });
    this.openedHeading = page.getByRole("heading", { name: "Account Opened!" });
    this.newAccountIdLink = page.locator("#newAccountId");
  }

  async goto(): Promise<void> {
    await this.page.goto(PARABANK_ROUTES.OPEN_ACCOUNT);
  }

  async openNewAccount(type: "CHECKING" | "SAVINGS", fromAccountId?: string): Promise<string> {
    await this.accountTypeSelect.selectOption(type);
    if (fromAccountId) {
      await this.fromAccountSelect.selectOption(fromAccountId);
    }
    // Wait for fromAccountId options to populate before clicking
    await this.fromAccountSelect.locator("option").first().waitFor({ state: "attached" });
    await this.openAccountButton.click();
    await this.newAccountIdLink.waitFor({ state: "visible" });
    return (await this.newAccountIdLink.innerText()).trim();
  }
}
