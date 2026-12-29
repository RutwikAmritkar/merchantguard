import { Locator, Page } from "@playwright/test";
import { PARABANK_ROUTES } from "../config/constants.js";

export class TransferFundsPage {
  readonly heading: Locator;
  readonly amountInput: Locator;
  readonly fromAccountSelect: Locator;
  readonly toAccountSelect: Locator;
  readonly transferButton: Locator;
  readonly completeHeading: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole("heading", { name: "Transfer Funds" });
    this.amountInput = page.locator("#amount");
    this.fromAccountSelect = page.locator("#fromAccountId");
    this.toAccountSelect = page.locator("#toAccountId");
    this.transferButton = page.getByRole("button", { name: "Transfer" });
    this.completeHeading = page.getByRole("heading", { name: "Transfer Complete!" });
  }

  async goto(): Promise<void> {
    await this.page.goto(PARABANK_ROUTES.TRANSFER);
  }

  async transferFunds(
    amountDollars: string,
    fromAccountId: string,
    toAccountId: string,
  ): Promise<void> {
    await this.fromAccountSelect.locator("option").first().waitFor({ state: "attached" });
    await this.amountInput.fill(amountDollars);
    await this.fromAccountSelect.selectOption(fromAccountId);
    await this.toAccountSelect.selectOption(toAccountId);
    await this.transferButton.click();
    await this.completeHeading.waitFor({ state: "visible" });
  }
}
