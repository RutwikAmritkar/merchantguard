import { Locator, Page } from "@playwright/test";
import { PARABANK_ROUTES } from "../config/constants.js";

export class LoginPage {
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly errorHeading: Locator;
  readonly errorMessage: Locator;

  constructor(private readonly page: Page) {
    this.usernameInput = page.locator('input[name="username"]');
    this.passwordInput = page.locator('input[name="password"]');
    this.loginButton = page.getByRole("button", { name: "Log In" });
    this.errorHeading = page.getByRole("heading", { name: "Error!" });
    this.errorMessage = page.locator("#rightPanel .error");
  }

  async goto(): Promise<void> {
    await this.page.goto(PARABANK_ROUTES.HOME);
  }

  async login(username: string, password: string): Promise<void> {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }
}
