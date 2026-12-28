import { Browser } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { AUTH_DIR } from "../config/constants.js";
import { executionConfig } from "../config/execution-config.js";
import { RegistrationPage } from "../pages/registration.page.js";
import { CustomerDataFactory, SyntheticCustomer } from "../test-data/factories/index.js";

export interface ProvisionedApiCustomer {
  readonly username: string;
  readonly password: string;
  readonly firstName: string;
}

export function loadOwnedApiCustomer(): ProvisionedApiCustomer {
  const filePath = path.join(AUTH_DIR, "api-customer.json");
  return JSON.parse(fs.readFileSync(filePath, "utf8")) as ProvisionedApiCustomer;
}

export async function registerIsolatedCustomer(
  browser: Browser,
  workerIndex: number,
): Promise<SyntheticCustomer> {
  const customer = CustomerDataFactory.build({}, workerIndex);
  const context = await browser.newContext({ baseURL: executionConfig.baseUrl });
  const page = await context.newPage();
  try {
    const regPage = new RegistrationPage(page);
    await regPage.goto();
    await regPage.registerCustomer(customer);
    await page
      .getByRole("heading", { name: `Welcome ${customer.username}` })
      .waitFor({ state: "visible", timeout: executionConfig.timeouts.navigationMs });
    return customer;
  } finally {
    await context.close();
  }
}
