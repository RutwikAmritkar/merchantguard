import { Locator, Page } from "@playwright/test";
import { dollarsToCents } from "../utils/financial.js";

export class AccountTableComponent {
  readonly table: Locator;
  readonly rows: Locator;

  constructor(page: Page) {
    this.table = page.locator("#accountTable");
    this.rows = this.table.locator("tbody tr");
  }

  rowByAccountId(accountId: string): Locator {
    return this.rows.filter({ hasText: accountId });
  }

  async getAccountIds(): Promise<string[]> {
    const links = this.rows.locator("td:first-child a");
    await links.first().waitFor({ state: "visible" });
    const count = await links.count();
    const ids: string[] = [];
    for (let i = 0; i < count; i++) {
      const text = (await links.nth(i).innerText()).trim();
      if (text) ids.push(text);
    }
    return ids;
  }

  async getBalanceCents(accountId: string): Promise<number> {
    const balanceCell = this.rowByAccountId(accountId).locator("td").nth(1);
    const text = (await balanceCell.innerText()).trim();
    return dollarsToCents(text);
  }

  async openAccount(accountId: string): Promise<void> {
    await this.rowByAccountId(accountId)
      .getByRole("link", { name: accountId, exact: true })
      .click();
  }

  async getDisplayedTotalCents(): Promise<number> {
    const totalRow = this.rows.filter({ hasText: "Total" });
    const text = (await totalRow.locator("td").nth(1).innerText()).trim();
    return dollarsToCents(text);
  }
}
