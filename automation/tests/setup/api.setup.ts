import { expect, test as setup } from "@playwright/test";
import fs from "node:fs/promises";
import path from "node:path";
import { AUTH_DIR } from "../../config/constants.js";
import { RegistrationPage } from "../../pages/registration.page.js";
import { CustomerDataFactory } from "../../test-data/factories/index.js";

export const API_CUSTOMER_FILE = path.join(AUTH_DIR, "api-customer.json");

setup("provision owned synthetic customer for API tests", async ({ page }) => {
  await fs.mkdir(AUTH_DIR, { recursive: true });
  const customer = CustomerDataFactory.build({}, 0);
  const regPage = new RegistrationPage(page);
  await regPage.goto();
  await regPage.registerCustomer(customer);
  await expect(regPage.successHeading).toBeVisible();

  await fs.writeFile(
    API_CUSTOMER_FILE,
    JSON.stringify({
      username: customer.username,
      password: customer.password,
      firstName: customer.firstName,
    }),
    "utf8",
  );
});
