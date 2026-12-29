import type {
  AttemptStatus,
  DiagnosticSummary,
  FailureClassification,
} from "../models/execution-record.js";

export interface ClassificationInput {
  readonly status: AttemptStatus;
  readonly errorMessage?: string;
  readonly errorStack?: string;
  readonly tags?: readonly string[];
  readonly diagnostics?: DiagnosticSummary;
}

interface ClassificationRule {
  readonly ruleId: string;
  readonly match: (ctx: ClassificationInput, combinedText: string) => FailureClassification | null;
}

const RULES: readonly ClassificationRule[] = [
  {
    ruleId: "ENV-001",
    match: (ctx, text) => {
      const has5xx =
        ctx.diagnostics?.failedRequests.some((r) => r.status !== undefined && r.status >= 500) ||
        ctx.diagnostics?.apiErrors.some((r) => r.status !== undefined && r.status >= 500) ||
        /\b(502|503|504)\b|HTTP\s+5\d{2}/i.test(text);
      if (
        has5xx ||
        /ECONNREFUSED|ENOTFOUND|ERR_NAME_NOT_RESOLVED|Could not open JDBC Connection|ParaBank.*Internal Error/i.test(
          text,
        )
      ) {
        return {
          category: "ENVIRONMENT_OUTAGE",
          confidence: "HIGH",
          ruleId: "ENV-001",
          reasoning:
            "Target application or network endpoint returned 5xx/connection-refused outage signal.",
        };
      }
      return null;
    },
  },
  {
    ruleId: "DATA-001",
    match: (_ctx, text) => {
      if (
        /already exists|Could not find account|no synthetic customer|ENOENT.*auth|storageState.*missing|fixture.*not provisioned/i.test(
          text,
        )
      ) {
        return {
          category: "TEST_DATA_OR_STATE",
          confidence: "HIGH",
          ruleId: "DATA-001",
          reasoning:
            "Failure indicates missing, collided, or unprovisioned synthetic test data/state.",
        };
      }
      return null;
    },
  },
  {
    ruleId: "AUTH-001",
    match: (ctx, text) => {
      const hasAuthHttp =
        ctx.diagnostics?.failedRequests.some((r) => r.status === 401 || r.status === 403) ||
        ctx.diagnostics?.apiErrors.some((r) => r.status === 401 || r.status === 403);
      if (
        hasAuthHttp ||
        /\b(401|403)\b|username and password could not be verified|Invalid username or password|session expired|unauthorized/i.test(
          text,
        )
      ) {
        return {
          category: "AUTH_OR_SESSION",
          confidence: "HIGH",
          ruleId: "AUTH-001",
          reasoning: "Authentication or session authorization failure detected.",
        };
      }
      return null;
    },
  },
  {
    ruleId: "CONTRACT-001",
    match: (_ctx, text) => {
      if (
        /ZodError|schema validation|Expected object, received|Expected array, received|Unexpected token .* in JSON|XML.*parse/i.test(
          text,
        )
      ) {
        return {
          category: "CONTRACT_OR_SCHEMA",
          confidence: "HIGH",
          ruleId: "CONTRACT-001",
          reasoning: "Runtime contract or Zod schema validation failed against response payload.",
        };
      }
      return null;
    },
  },
  {
    ruleId: "FIN-001",
    match: (ctx, text) => {
      if (
        ctx.diagnostics?.ambiguousFinancialMutation ||
        /reconcil|balance.*mismatch|conservation|Expected.*cents|Expected total|debit.*credit|transaction.*amount.*mismatch/i.test(
          text,
        )
      ) {
        return {
          category: "FINANCIAL_ASSERTION",
          confidence: ctx.diagnostics?.ambiguousFinancialMutation ? "MEDIUM" : "HIGH",
          ruleId: "FIN-001",
          reasoning: ctx.diagnostics?.ambiguousFinancialMutation
            ? "Mutating financial operation ended in an ambiguous transport/timeout state."
            : "Financial balance, conservation, or reconciliation assertion failed.",
        };
      }
      return null;
    },
  },
  {
    ruleId: "UI-001",
    match: (_ctx, text) => {
      if (
        /strict mode violation|waiting for locator|getByRole|getByTestId|toBeVisible|toHaveText|element is not attached|not visible/i.test(
          text,
        )
      ) {
        return {
          category: "LOCATOR_OR_UI_CHANGE",
          confidence: "MEDIUM",
          ruleId: "UI-001",
          reasoning: "UI locator resolution or DOM state assertion failed.",
        };
      }
      return null;
    },
  },
  {
    ruleId: "TIME-001",
    match: (ctx, text) => {
      if (
        ctx.status === "timedOut" ||
        /Test timeout of \d+ms exceeded|TimeoutError|exceeded while waiting/i.test(text)
      ) {
        return {
          category: "TIMEOUT_OR_LATENCY",
          confidence: ctx.status === "timedOut" ? "HIGH" : "MEDIUM",
          ruleId: "TIME-001",
          reasoning: "Playwright test or action exceeded configured timeout threshold.",
        };
      }
      return null;
    },
  },
  {
    ruleId: "NET-001",
    match: (ctx, text) => {
      if (
        /ECONNRESET|ETIMEDOUT|ERR_NETWORK_CHANGED|net::ERR_|socket hang up/i.test(text) ||
        (ctx.diagnostics?.failedRequests.length ?? 0) > 0
      ) {
        return {
          category: "NETWORK_OR_TRANSIENT",
          confidence: "MEDIUM",
          ruleId: "NET-001",
          reasoning: "Transient network transport failure or failed browser request observed.",
        };
      }
      return null;
    },
  },
];

export function classifyFailure(input: ClassificationInput): FailureClassification {
  const combinedText = [input.errorMessage ?? "", input.errorStack ?? ""].join("\n");

  for (const rule of RULES) {
    const match = rule.match(input, combinedText);
    if (match) {
      return match;
    }
  }

  return {
    category: "UNKNOWN",
    confidence: combinedText.trim().length > 0 ? "LOW" : "UNKNOWN",
    ruleId: "UNK-000",
    reasoning: "No deterministic failure classification rule matched the error signature.",
  };
}
