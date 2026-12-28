import { Locator, Page } from "@playwright/test";
import { PARABANK_ROUTES } from "../config/constants.js";

export class FindTransactionsPage {
  readonly heading: Locator;
  readonly accountSelect: Locator;
  readonly transactionIdInput: Locator;
  readonly findByIdButton: Locator;
  readonly transactionDateInput: Locator;
  readonly findByDateButton: Locator;
  readonly fromDateInput: Locator;
  readonly toDateInput: Locator;
  readonly findByDateRangeButton: Locator;
  readonly amountInput: Locator;
  readonly findByAmountButton: Locator;
  readonly resultsHeading: Locator;
  readonly resultsTable: Locator;
  readonly resultRows: Locator;
  readonly validResultRows: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole("heading", { name: "Find Transactions" });
    this.accountSelect = page.locator("#accountId");
    this.transactionIdInput = page.locator("#transactionId");
    this.findByIdButton = page.locator("#findById");
    this.transactionDateInput = page.locator("#transactionDate");
    this.findByDateButton = page.locator("#findByDate");
    this.fromDateInput = page.locator("#fromDate");
    this.toDateInput = page.locator("#toDate");
    this.findByDateRangeButton = page.locator("#findByDateRange");
    this.amountInput = page.locator("#amount");
    this.findByAmountButton = page.locator("#findByAmount");
    this.resultsHeading = page.getByRole("heading", { name: "Transaction Results" });
    this.resultsTable = page.locator("#transactionTable");
    this.resultRows = this.resultsTable.locator("tbody tr");
    this.validResultRows = this.resultsTable.locator('tbody tr:not(:has-text("NaN-NaN-NaN"))');
  }

  async goto(): Promise<void> {
    await this.page.goto(PARABANK_ROUTES.FIND_TRANSACTIONS);
  }

  async findByAmount(amountDollars: string, accountId?: string): Promise<void> {
    await this.accountSelect.locator("option").first().waitFor({ state: "attached" });
    if (accountId) await this.accountSelect.selectOption(accountId);
    await this.amountInput.fill(amountDollars);
    await this.findByAmountButton.click();
  }

  async findById(transactionId: string, accountId?: string): Promise<void> {
    await this.accountSelect.locator("option").first().waitFor({ state: "attached" });
    if (accountId) await this.accountSelect.selectOption(accountId);
    await this.transactionIdInput.fill(transactionId);
    await this.findByIdButton.click();
  }

  async findByDate(dateStr: string, accountId?: string): Promise<void> {
    await this.accountSelect.locator("option").first().waitFor({ state: "attached" });
    if (accountId) await this.accountSelect.selectOption(accountId);
    await this.transactionDateInput.fill(dateStr);
    await this.findByDateButton.click();
  }

  async findByDateRange(fromDate: string, toDate: string, accountId?: string): Promise<void> {
    await this.accountSelect.locator("option").first().waitFor({ state: "attached" });
    if (accountId) await this.accountSelect.selectOption(accountId);
    await this.fromDateInput.fill(fromDate);
    await this.toDateInput.fill(toDate);
    await this.findByDateRangeButton.click();
  }
}
