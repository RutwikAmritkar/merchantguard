import {
  DiagnosticSummarySchema,
  type DiagnosticSummary,
  type FailedRequestDiagnostic,
} from "../reporting/models/execution-record.js";
import {
  sanitizeDiagnosticText,
  sanitizeDiagnosticValue,
} from "../reporting/sanitizers/secret-sanitizer.js";

export const ARTIFACT_RETENTION_POLICY = {
  maxHistoryRuns: 100,
  maxReliabilityFiles: 50,
  maxAttachmentNames: 15,
  maxFailedRequests: 20,
  maxConsoleErrors: 20,
} as const;

const MUTATING_FINANCIAL_PATH_PATTERN =
  /\/(transfer|billpay|requestLoan|createAccount|transfer\.htm|billpay\.htm|requestloan\.htm|openaccount\.htm)/i;

export function detectAmbiguousFinancialMutation(
  errorMessage: string | undefined,
  failedRequests: readonly FailedRequestDiagnostic[],
  titleOrTags?: string,
): boolean {
  const text = `${errorMessage ?? ""} ${titleOrTags ?? ""}`;
  const isTimeoutOrTransport =
    /timeout|ECONNRESET|ETIMEDOUT|socket hang up|502|503|504|network/i.test(text);

  if (!isTimeoutOrTransport) {
    return false;
  }

  const hasMutatingRequest = failedRequests.some(
    (req) => req.method.toUpperCase() === "POST" && MUTATING_FINANCIAL_PATH_PATTERN.test(req.url),
  );

  const hasMutatingContext =
    /transfer|bill\s*pay|loan\s*request|open\s*account|fund\s*transfer/i.test(text);

  return hasMutatingRequest || hasMutatingContext;
}

export interface AttachmentLike {
  readonly name: string;
  readonly contentType: string;
  readonly body?: Buffer;
}

export function extractDiagnosticSummary(
  attachments: readonly AttachmentLike[],
  errorMessage: string | undefined,
  titleAndTags: string,
): DiagnosticSummary {
  const attachmentNames = attachments
    .slice(0, ARTIFACT_RETENTION_POLICY.maxAttachmentNames)
    .map((a) => sanitizeDiagnosticText(a.name, 120));

  let parsedCustom: Partial<DiagnosticSummary> = {};
  const customAttachment = attachments.find(
    (a) => a.name === "mg-diagnostics" && a.contentType === "application/json" && a.body,
  );

  if (customAttachment?.body) {
    try {
      const raw: unknown = JSON.parse(customAttachment.body.toString("utf-8"));
      const validated = DiagnosticSummarySchema.partial().safeParse(raw);
      if (validated.success) {
        parsedCustom = validated.data;
      }
    } catch {
      // Ignore malformed optional diagnostic attachment
    }
  }

  const failedRequests = sanitizeDiagnosticValue(
    (parsedCustom.failedRequests ?? []).slice(0, ARTIFACT_RETENTION_POLICY.maxFailedRequests),
  );
  const apiErrors = sanitizeDiagnosticValue(
    (parsedCustom.apiErrors ?? []).slice(0, ARTIFACT_RETENTION_POLICY.maxFailedRequests),
  );
  const consoleErrors = sanitizeDiagnosticValue(
    (parsedCustom.consoleErrors ?? []).slice(0, ARTIFACT_RETENTION_POLICY.maxConsoleErrors),
  );

  const ambiguousFinancialMutation =
    parsedCustom.ambiguousFinancialMutation ??
    detectAmbiguousFinancialMutation(errorMessage, [...failedRequests, ...apiErrors], titleAndTags);

  return {
    failedRequests,
    consoleErrors,
    apiErrors,
    ambiguousFinancialMutation,
    financialContext: parsedCustom.financialContext
      ? sanitizeDiagnosticValue(parsedCustom.financialContext)
      : undefined,
    attachmentCount: attachments.length,
    attachmentNames,
  };
}
