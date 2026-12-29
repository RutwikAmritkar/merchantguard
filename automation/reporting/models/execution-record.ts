import { z } from "zod";

export const RELIABILITY_SCHEMA_VERSION = "1.0.0" as const;

export const FailureCategorySchema = z.enum([
  "ENVIRONMENT_OUTAGE",
  "TEST_DATA_OR_STATE",
  "AUTH_OR_SESSION",
  "CONTRACT_OR_SCHEMA",
  "FINANCIAL_ASSERTION",
  "LOCATOR_OR_UI_CHANGE",
  "TIMEOUT_OR_LATENCY",
  "NETWORK_OR_TRANSIENT",
  "UNKNOWN",
]);

export type FailureCategory = z.infer<typeof FailureCategorySchema>;

export const ConfidenceLevelSchema = z.enum(["HIGH", "MEDIUM", "LOW", "UNKNOWN"]);
export type ConfidenceLevel = z.infer<typeof ConfidenceLevelSchema>;

export const AttemptStatusSchema = z.enum([
  "passed",
  "failed",
  "timedOut",
  "skipped",
  "interrupted",
]);
export type AttemptStatus = z.infer<typeof AttemptStatusSchema>;

export const ErrorLocationSchema = z.object({
  file: z.string(),
  line: z.number().int().nonnegative(),
  column: z.number().int().nonnegative(),
});
export type ErrorLocation = z.infer<typeof ErrorLocationSchema>;

export const FailedRequestDiagnosticSchema = z.object({
  method: z.string(),
  url: z.string(),
  status: z.number().int().optional(),
  failureText: z.string().optional(),
});
export type FailedRequestDiagnostic = z.infer<typeof FailedRequestDiagnosticSchema>;

export const FinancialContextDiagnosticSchema = z.object({
  operation: z.string(),
  accountIds: z.array(z.string()).default([]),
  amountCents: z.number().int().optional(),
  note: z.string().optional(),
});
export type FinancialContextDiagnostic = z.infer<typeof FinancialContextDiagnosticSchema>;

export const DiagnosticSummarySchema = z.object({
  failedRequests: z.array(FailedRequestDiagnosticSchema).default([]),
  consoleErrors: z.array(z.string()).default([]),
  apiErrors: z.array(FailedRequestDiagnosticSchema).default([]),
  ambiguousFinancialMutation: z.boolean().default(false),
  financialContext: FinancialContextDiagnosticSchema.optional(),
  attachmentCount: z.number().int().nonnegative().default(0),
  attachmentNames: z.array(z.string()).default([]),
});
export type DiagnosticSummary = z.infer<typeof DiagnosticSummarySchema>;

export const FailureClassificationSchema = z.object({
  category: FailureCategorySchema,
  confidence: ConfidenceLevelSchema,
  ruleId: z.string(),
  reasoning: z.string(),
});
export type FailureClassification = z.infer<typeof FailureClassificationSchema>;

export const AttemptRecordSchema = z.object({
  attemptId: z.string().min(1),
  testId: z.string().min(1),
  title: z.string().min(1),
  suitePath: z.array(z.string()),
  projectName: z.string().min(1),
  file: z.string().min(1),
  line: z.number().int().nonnegative(),
  tags: z.array(z.string()),
  annotations: z.array(
    z.object({
      type: z.string(),
      description: z.string().optional(),
    }),
  ),
  expectedStatus: AttemptStatusSchema,
  status: AttemptStatusSchema,
  retry: z.number().int().nonnegative(),
  workerIndex: z.number().int().nonnegative(),
  parallelIndex: z.number().int().nonnegative(),
  startTime: z.string(),
  durationMs: z.number().nonnegative(),
  errorMessage: z.string().optional(),
  errorStack: z.string().optional(),
  errorLocation: ErrorLocationSchema.optional(),
  classification: FailureClassificationSchema.optional(),
  fingerprint: z.string().optional(),
  diagnostics: DiagnosticSummarySchema.default({
    failedRequests: [],
    consoleErrors: [],
    apiErrors: [],
    ambiguousFinancialMutation: false,
    attachmentCount: 0,
    attachmentNames: [],
  }),
});
export type AttemptRecord = z.infer<typeof AttemptRecordSchema>;

export const ExecutionSummarySchema = z.object({
  totalTests: z.number().int().nonnegative(),
  totalAttempts: z.number().int().nonnegative(),
  passedFirstAttempt: z.number().int().nonnegative(),
  passedAfterRetry: z.number().int().nonnegative(),
  failed: z.number().int().nonnegative(),
  skipped: z.number().int().nonnegative(),
  timedOut: z.number().int().nonnegative(),
  interrupted: z.number().int().nonnegative(),
  flakyRecoveredTests: z.number().int().nonnegative(),
  durationMs: z.number().nonnegative(),
});
export type ExecutionSummary = z.infer<typeof ExecutionSummarySchema>;

export const ExecutionRecordSchema = z.object({
  schemaVersion: z.literal(RELIABILITY_SCHEMA_VERSION),
  executionId: z.string().min(1),
  runTimestamp: z.string(),
  targetEnv: z.string().min(1),
  branch: z.string().optional(),
  commitSha: z.string().optional(),
  ciRunUrl: z.string().optional(),
  shardIndex: z.number().int().min(1).optional(),
  shardTotal: z.number().int().min(1).optional(),
  workers: z.number().int().min(1),
  maxRetries: z.number().int().nonnegative(),
  status: z.enum(["passed", "failed", "timedout", "interrupted"]),
  incompleteReason: z.string().optional(),
  summary: ExecutionSummarySchema,
  attempts: z.array(AttemptRecordSchema),
});
export type ExecutionRecord = z.infer<typeof ExecutionRecordSchema>;
