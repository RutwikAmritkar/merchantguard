import { expect, Locator, Page } from "@playwright/test";
import { PARABANK_ROUTES } from "../config/constants.js";

export class UpdateProfilePage {
  readonly heading: Locator;
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly streetInput: Locator;
  readonly cityInput: Locator;
  readonly stateInput: Locator;
  readonly zipCodeInput: Locator;
  readonly phoneInput: Locator;
  readonly updateButton: Locator;
  readonly updatedHeading: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole("heading", { name: "Update Profile" });
    this.firstNameInput = page.locator('[id="customer.firstName"]');
    this.lastNameInput = page.locator('[id="customer.lastName"]');
    this.streetInput = page.locator('[id="customer.address.street"]');
    this.cityInput = page.locator('[id="customer.address.city"]');
    this.stateInput = page.locator('[id="customer.address.state"]');
    this.zipCodeInput = page.locator('[id="customer.address.zipCode"]');
    this.phoneInput = page.locator('[id="customer.phoneNumber"]');
    this.updateButton = page.getByRole("button", { name: "Update Profile" });
    this.updatedHeading = page.getByRole("heading", { name: "Profile Updated" });
  }

  async goto(): Promise<void> {
    await this.page.goto(PARABANK_ROUTES.UPDATE_PROFILE);
  }

  async updateContactInfo(input: {
    street?: string;
    city?: string;
    phoneNumber?: string;
  }): Promise<void> {
    await expect(this.firstNameInput).not.toHaveValue("");
    if (input.street !== undefined) await this.streetInput.fill(input.street);
    if (input.city !== undefined) await this.cityInput.fill(input.city);
    if (input.phoneNumber !== undefined) await this.phoneInput.fill(input.phoneNumber);
    await this.updateButton.click();
  }
}
