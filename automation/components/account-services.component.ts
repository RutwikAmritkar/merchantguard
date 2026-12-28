import { Locator, Page } from "@playwright/test";

export type AccountServiceLink =
  | "Open New Account"
  | "Accounts Overview"
  | "Transfer Funds"
  | "Bill Pay"
  | "Find Transactions"
  | "Update Contact Info"
  | "Request Loan"
  | "Log Out";

export class AccountServicesComponent {
  readonly root: Locator;

  constructor(page: Page) {
    this.root = page.locator("#leftPanel");
  }

  link(name: AccountServiceLink): Locator {
    return this.root.getByRole("link", { name, exact: true });
  }

  async navigateTo(name: AccountServiceLink): Promise<void> {
    await this.link(name).click();
  }
}
