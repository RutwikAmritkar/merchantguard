import { Locator, Page } from "@playwright/test";
import { AccountServicesComponent } from "../components/account-services.component.js";
import { AccountTableComponent } from "../components/account-table.component.js";
import { HeaderComponent } from "../components/header.component.js";
import { PARABANK_ROUTES } from "../config/constants.js";

export class AccountsOverviewPage {
  readonly heading: Locator;
  readonly header: HeaderComponent;
  readonly accountServices: AccountServicesComponent;
  readonly accountTable: AccountTableComponent;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole("heading", { name: "Accounts Overview" });
    this.header = new HeaderComponent(page);
    this.accountServices = new AccountServicesComponent(page);
    this.accountTable = new AccountTableComponent(page);
  }

  async goto(): Promise<void> {
    await this.page.goto(PARABANK_ROUTES.OVERVIEW);
  }

  async getAccountBalance(accountId: string): Promise<number> {
    return this.accountTable.getBalanceCents(accountId);
  }

  async logout(): Promise<void> {
    await this.accountServices.navigateTo("Log Out");
  }
}
