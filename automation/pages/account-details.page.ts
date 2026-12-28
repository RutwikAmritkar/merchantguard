import { Locator, Page } from "@playwright/test";
import { dollarsToCents } from "../utils/financial.js";

export class AccountDetailsPage {
  readonly heading: Locator;
  readonly accountIdCell: Locator;
  readonly accountTypeCell: Locator;
  readonly balanceCell: Locator;
  readonly availableBalanceCell: Locator;
  readonly transactionTable: Locator;
  readonly transactionRows: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole("heading", { name: "Account Details" });
    this.accountIdCell = page.locator("#accountId");
    this.accountTypeCell = page.locator("#accountType");
    this.balanceCell = page.locator("#balance");
    this.availableBalanceCell = page.locator("#availableBalance");
    this.transactionTable = page.locator("#transactionTable");
    this.transactionRows = this.transactionTable.locator("tbody tr");
  }

  async goto(accountId: string): Promise<void> {
    await this.page.goto(`activity.htm?id=${accountId}`);
  }

  async getBalanceCents(): Promise<number> {
    await this.balanceCell.waitFor({ state: "visible" });
    const text = (await this.balanceCell.innerText()).trim();
    return dollarsToCents(text);
  }
}
