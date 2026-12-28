import { Locator, Page } from "@playwright/test";
import { PARABANK_ROUTES } from "../config/constants.js";

export class RequestLoanPage {
  readonly heading: Locator;
  readonly amountInput: Locator;
  readonly downPaymentInput: Locator;
  readonly fromAccountSelect: Locator;
  readonly applyButton: Locator;
  readonly processedHeading: Locator;
  readonly loanStatusCell: Locator;
  readonly newAccountIdLink: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole("heading", { name: "Apply for a Loan" });
    this.amountInput = page.locator("#amount");
    this.downPaymentInput = page.locator("#downPayment");
    this.fromAccountSelect = page.locator("#fromAccountId");
    this.applyButton = page.getByRole("button", { name: "Apply Now" });
    this.processedHeading = page.getByRole("heading", { name: "Loan Request Processed" });
    this.loanStatusCell = page.locator("#loanStatus");
    this.newAccountIdLink = page.locator("#newAccountId");
  }

  async goto(): Promise<void> {
    await this.page.goto(PARABANK_ROUTES.REQUEST_LOAN);
  }

  async applyForLoan(
    amountDollars: string,
    downPaymentDollars: string,
    fromAccountId?: string,
  ): Promise<void> {
    await this.fromAccountSelect.locator("option").first().waitFor({ state: "attached" });
    await this.amountInput.fill(amountDollars);
    await this.downPaymentInput.fill(downPaymentDollars);
    if (fromAccountId) {
      await this.fromAccountSelect.selectOption(fromAccountId);
    }
    await this.applyButton.click();
  }
}
