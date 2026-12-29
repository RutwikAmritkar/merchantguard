import { Locator, Page } from "@playwright/test";
import { PARABANK_ROUTES } from "../config/constants.js";
import { PayeePayload } from "../test-data/factories/index.js";

export class BillPayPage {
  readonly heading: Locator;
  readonly payeeNameInput: Locator;
  readonly streetInput: Locator;
  readonly cityInput: Locator;
  readonly stateInput: Locator;
  readonly zipCodeInput: Locator;
  readonly phoneInput: Locator;
  readonly accountInput: Locator;
  readonly verifyAccountInput: Locator;
  readonly amountInput: Locator;
  readonly fromAccountSelect: Locator;
  readonly sendPaymentButton: Locator;
  readonly completeHeading: Locator;
  readonly payeeNameResult: Locator;
  readonly amountResult: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole("heading", { name: "Bill Payment Service" });
    this.payeeNameInput = page.locator('input[name="payee.name"]');
    this.streetInput = page.locator('input[name="payee.address.street"]');
    this.cityInput = page.locator('input[name="payee.address.city"]');
    this.stateInput = page.locator('input[name="payee.address.state"]');
    this.zipCodeInput = page.locator('input[name="payee.address.zipCode"]');
    this.phoneInput = page.locator('input[name="payee.phoneNumber"]');
    this.accountInput = page.locator('input[name="payee.accountNumber"]');
    this.verifyAccountInput = page.locator('input[name="verifyAccount"]');
    this.amountInput = page.locator('input[name="amount"]');
    this.fromAccountSelect = page.locator('select[name="fromAccountId"]');
    this.sendPaymentButton = page.getByRole("button", { name: "Send Payment" });
    this.completeHeading = page.getByRole("heading", { name: "Bill Payment Complete" });
    this.payeeNameResult = page.locator("#payeeName");
    this.amountResult = page.locator("#amount");
  }

  async goto(): Promise<void> {
    await this.page.goto(PARABANK_ROUTES.BILL_PAY);
  }

  async payBill(
    payee: PayeePayload,
    amountDollars: string,
    fromAccountId?: string,
    verifyAccountOverride?: string,
  ): Promise<void> {
    await this.fromAccountSelect.locator("option").first().waitFor({ state: "attached" });
    await this.payeeNameInput.fill(payee.name);
    await this.streetInput.fill(payee.address.street);
    await this.cityInput.fill(payee.address.city);
    await this.stateInput.fill(payee.address.state);
    await this.zipCodeInput.fill(payee.address.zipCode);
    await this.phoneInput.fill(payee.phoneNumber);
    await this.accountInput.fill(String(payee.accountNumber));
    await this.verifyAccountInput.fill(verifyAccountOverride ?? String(payee.accountNumber));
    await this.amountInput.fill(amountDollars);
    if (fromAccountId) {
      await this.fromAccountSelect.selectOption(fromAccountId);
    }
    await this.sendPaymentButton.click();
  }
}
