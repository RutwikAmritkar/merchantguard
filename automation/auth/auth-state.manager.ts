import { Browser, BrowserContext, Page } from "@playwright/test";
import fs from "node:fs/promises";
import path from "node:path";
import { AUTH_DIR } from "../config/constants.js";
import { executionConfig } from "../config/execution-config.js";

export function getCustomerStorageStatePath(executionId: string): string {
  const sanitized = executionId.replace(/[^a-zA-Z0-9_-]/g, "_");
  if (!sanitized) {
    throw new Error("Execution ID must contain at least one alphanumeric character.");
  }
  const resolved = path.resolve(AUTH_DIR, `${sanitized}.json`);
  const authRoot = path.resolve(AUTH_DIR);
  if (!resolved.startsWith(authRoot + path.sep)) {
    throw new Error(`Unsafe storageState path outside AUTH_DIR: ${resolved}`);
  }
  return resolved;
}

export async function captureUiAuthState(page: Page, statePath: string): Promise<void> {
  await fs.mkdir(path.dirname(statePath), { recursive: true });
  await page.context().storageState({ path: statePath });
}

export async function createContextFromAuthState(
  browser: Browser,
  statePath: string,
): Promise<BrowserContext> {
  return browser.newContext({
    baseURL: executionConfig.baseUrl,
    storageState: statePath,
  });
}

export async function removeAuthStateFile(statePath: string): Promise<void> {
  await fs.rm(statePath, { force: true });
}
