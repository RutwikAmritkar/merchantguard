import { AccountsOverviewPage } from "../pages/accounts-overview.page.js";
import { OpenAccountPage } from "../pages/open-account.page.js";
import { TransferFundsPage } from "../pages/transfer-funds.page.js";

export class BankingWorkflow {
  constructor(
    private readonly overviewPage: AccountsOverviewPage,
    private readonly openAccountPage: OpenAccountPage,
    private readonly transferPage: TransferFundsPage,
  ) {}

  async openSavingsAndTransfer(amountDollars: string): Promise<{
    sourceAccountId: string;
    newSavingsAccountId: string;
    sourceBeforeCents: number;
    destBeforeCents: number;
    sourceAfterCents: number;
    destAfterCents: number;
  }> {
    await this.overviewPage.goto();
    const initialIds = await this.overviewPage.accountTable.getAccountIds();
    const sourceAccountId = initialIds[0];
    if (!sourceAccountId) {
      throw new Error("Expected at least one initial account on Accounts Overview");
    }

    await this.openAccountPage.goto();
    const newSavingsAccountId = await this.openAccountPage.openNewAccount(
      "SAVINGS",
      sourceAccountId,
    );

    // Read balances after account opening (which funds the new account from source)
    await this.overviewPage.goto();
    const sourceBeforeCents = await this.overviewPage.getAccountBalance(sourceAccountId);
    const destBeforeCents = await this.overviewPage.getAccountBalance(newSavingsAccountId);

    await this.transferPage.goto();
    await this.transferPage.transferFunds(amountDollars, sourceAccountId, newSavingsAccountId);

    await this.overviewPage.goto();
    const sourceAfterCents = await this.overviewPage.getAccountBalance(sourceAccountId);
    const destAfterCents = await this.overviewPage.getAccountBalance(newSavingsAccountId);

    return {
      sourceAccountId,
      newSavingsAccountId,
      sourceBeforeCents,
      destBeforeCents,
      sourceAfterCents,
      destAfterCents,
    };
  }
}
