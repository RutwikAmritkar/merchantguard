import dotenv from "dotenv";
import path from "node:path";
import { z } from "zod";

dotenv.config({ path: path.resolve(process.cwd(), ".env") });

const ALLOWED_HOSTS = new Set(["parabank.parasoft.com", "localhost", "127.0.0.1"]);

export function normalizeBaseUrl(rawUrl: string, requiredSuffix: string): string {
  const parsed = new URL(rawUrl);
  let pathname = parsed.pathname;
  if (!pathname.endsWith("/")) {
    pathname = `${pathname}/`;
  }
  if (!pathname.endsWith(requiredSuffix)) {
    throw new Error(`URL '${rawUrl}' must preserve the required '${requiredSuffix}' path prefix.`);
  }
  parsed.pathname = pathname;
  parsed.search = "";
  parsed.hash = "";
  return parsed.toString();
}

const EnvSchema = z.object({
  TARGET_ENV: z.enum(["public-demo", "local-parabank", "ci"]).default("public-demo"),
  BASE_URL: z.string().url().default("https://parabank.parasoft.com/parabank/"),
  API_BASE_URL: z.string().url().default("https://parabank.parasoft.com/parabank/services/bank/"),
  HEADLESS: z
    .enum(["true", "false"])
    .default("true")
    .transform((v) => v === "true"),
  WORKERS: z.coerce.number().int().min(1).max(4).default(1),
  RETRIES: z.coerce.number().int().min(0).max(2).default(0),
  TEST_TIMEOUT: z.coerce.number().int().min(5000).max(120000).default(30000),
  EXPECT_TIMEOUT: z.coerce.number().int().min(1000).max(30000).default(7500),
  NAVIGATION_TIMEOUT: z.coerce.number().int().min(5000).max(60000).default(20000),
  ACTION_TIMEOUT: z.coerce.number().int().min(1000).max(30000).default(10000),
  TEST_DATA_SEED: z.coerce.number().int().min(1).default(20261226),
  EXECUTION_ID: z.string().min(1).default("local-run"),
  SHARD_INDEX: z.coerce.number().int().min(1).optional(),
  SHARD_TOTAL: z.coerce.number().int().min(1).optional(),
});

export type AutomationEnvironment = Readonly<z.infer<typeof EnvSchema>>;

export function parseAutomationEnvironment(
  rawEnv: Record<string, string | undefined> = process.env,
): AutomationEnvironment {
  const parsed = EnvSchema.safeParse({
    TARGET_ENV: rawEnv.TARGET_ENV,
    BASE_URL: rawEnv.BASE_URL,
    API_BASE_URL: rawEnv.API_BASE_URL,
    HEADLESS: rawEnv.HEADLESS,
    WORKERS: rawEnv.WORKERS,
    RETRIES: rawEnv.RETRIES,
    TEST_TIMEOUT: rawEnv.TEST_TIMEOUT,
    EXPECT_TIMEOUT: rawEnv.EXPECT_TIMEOUT,
    NAVIGATION_TIMEOUT: rawEnv.NAVIGATION_TIMEOUT,
    ACTION_TIMEOUT: rawEnv.ACTION_TIMEOUT,
    TEST_DATA_SEED: rawEnv.TEST_DATA_SEED,
    EXECUTION_ID: rawEnv.EXECUTION_ID ?? rawEnv.GITHUB_RUN_ID,
    SHARD_INDEX: rawEnv.SHARD_INDEX,
    SHARD_TOTAL: rawEnv.SHARD_TOTAL,
  });

  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ");
    throw new Error(`Invalid automation environment configuration: ${issues}`);
  }

  if (
    parsed.data.SHARD_INDEX !== undefined &&
    parsed.data.SHARD_TOTAL !== undefined &&
    parsed.data.SHARD_INDEX > parsed.data.SHARD_TOTAL
  ) {
    throw new Error(
      `SHARD_INDEX (${parsed.data.SHARD_INDEX}) cannot exceed SHARD_TOTAL (${parsed.data.SHARD_TOTAL}).`,
    );
  }

  const normalizedBaseUrl = normalizeBaseUrl(parsed.data.BASE_URL, "/parabank/");
  const normalizedApiBaseUrl = normalizeBaseUrl(parsed.data.API_BASE_URL, "/services/bank/");

  const baseHost = new URL(normalizedBaseUrl).hostname;
  const apiHost = new URL(normalizedApiBaseUrl).hostname;

  if (!ALLOWED_HOSTS.has(baseHost) || !ALLOWED_HOSTS.has(apiHost)) {
    throw new Error(
      `Unsafe target host detected (base='${baseHost}', api='${apiHost}'). Only approved ParaBank demo or local hosts are permitted.`,
    );
  }

  return Object.freeze({
    ...parsed.data,
    BASE_URL: normalizedBaseUrl,
    API_BASE_URL: normalizedApiBaseUrl,
  });
}

export const envConfig = parseAutomationEnvironment();
