import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { expect, test } from "@playwright/test";
import { detectAmbiguousFinancialMutation } from "../../diagnostics/diagnostic-collector.js";
import { evaluateReleaseConfidence } from "../../reporting/analytics/release-gate.js";
import {
  analyzeTestFlakiness,
  compareExecutions,
  computeExecutionMetrics,
  formatMetricPercentage,
} from "../../reporting/analytics/reliability-analytics.js";
import { classifyFailure } from "../../reporting/classifiers/failure-classifier.js";
import { buildExecutionId, buildStableTestId } from "../../reporting/collectors/identity.js";
import {
  escapeHtml,
  generateReliabilityDashboardHtml,
} from "../../reporting/dashboard/dashboard-generator.js";
import {
  generateFailureFingerprint,
  normalizeErrorForFingerprint,
} from "../../reporting/fingerprints/fingerprint.js";
import {
  appendExecutionToHistory,
  loadHistoryStore,
  mergeShardExecutions,
  pruneHistoryStore,
} from "../../reporting/history/history-store.js";
import {
  RELIABILITY_SCHEMA_VERSION,
  type AttemptRecord,
  type ExecutionRecord,
} from "../../reporting/models/execution-record.js";
import { evaluateQuarantineRecommendations } from "../../reporting/quarantine/quarantine-engine.js";
import {
  sanitizeDiagnosticText,
  sanitizeDiagnosticValue,
} from "../../reporting/sanitizers/secret-sanitizer.js";

function makeAttempt(overrides: Partial<AttemptRecord> = {}): AttemptRecord {
  return {
    attemptId: "exec-1::mg-test-1::r0",
    testId: "mg-test-1",
    title: "transfers funds cleanly",
    suitePath: ["Transfers"],
    projectName: "chromium",
    file: "automation/tests/ui/transfers/transfer.spec.ts",
    line: 10,
    tags: ["@p0"],
    annotations: [],
    expectedStatus: "passed",
    status: "passed",
    retry: 0,
    workerIndex: 0,
    parallelIndex: 0,
    startTime: "2026-12-27T07:00:00.000Z",
    durationMs: 1200,
    diagnostics: {
      failedRequests: [],
      consoleErrors: [],
      apiErrors: [],
      ambiguousFinancialMutation: false,
      attachmentCount: 0,
      attachmentNames: [],
    },
    ...overrides,
  };
}

function makeExecution(overrides: Partial<ExecutionRecord> = {}): ExecutionRecord {
  const attempts = overrides.attempts ?? [makeAttempt()];
  return {
    schemaVersion: RELIABILITY_SCHEMA_VERSION,
    executionId: "exec-1",
    runTimestamp: "2026-12-27T07:00:00.000Z",
    targetEnv: "public-demo",
    workers: 1,
    maxRetries: 1,
    status: "passed",
    summary: {
      totalTests: 1,
      totalAttempts: attempts.length,
      passedFirstAttempt: 1,
      passedAfterRetry: 0,
      failed: 0,
      skipped: 0,
      timedOut: 0,
      interrupted: 0,
      flakyRecoveredTests: 0,
      durationMs: 1200,
    },
    attempts,
    ...overrides,
  };
}

test.describe("Phase 8 Reliability Intelligence Offline Suite @framework", () => {
  test("classifies failures deterministically with precedence and detects ambiguous financial mutations", () => {
    const envOutage = classifyFailure({
      status: "timedOut",
      errorMessage: "Test timeout of 30000ms exceeded while waiting for HTTP 503",
      diagnostics: {
        failedRequests: [
          { method: "GET", url: "https://parabank.parasoft.com/parabank/", status: 503 },
        ],
        consoleErrors: [],
        apiErrors: [],
        ambiguousFinancialMutation: false,
        attachmentCount: 0,
        attachmentNames: [],
      },
    });
    expect(envOutage.category).toBe("ENVIRONMENT_OUTAGE");
    expect(envOutage.confidence).toBe("HIGH");

    const contractErr = classifyFailure({
      status: "failed",
      errorMessage: "ZodError: Expected object, received string",
    });
    expect(contractErr.category).toBe("CONTRACT_OR_SCHEMA");

    const ambiguous = detectAmbiguousFinancialMutation(
      "Request timeout after 10000ms during fund transfer",
      [
        {
          method: "POST",
          url: "https://parabank.parasoft.com/parabank/services/bank/transfer",
          status: 504,
        },
      ],
    );
    expect(ambiguous).toBe(true);

    const finFailure = classifyFailure({
      status: "failed",
      errorMessage: "Reconciliation failed",
      diagnostics: {
        failedRequests: [],
        consoleErrors: [],
        apiErrors: [],
        ambiguousFinancialMutation: true,
        attachmentCount: 0,
        attachmentNames: [],
      },
    });
    expect(finFailure.category).toBe("FINANCIAL_ASSERTION");
    expect(finFailure.confidence).toBe("MEDIUM");

    const unknown = classifyFailure({
      status: "failed",
      errorMessage: "Unexpected custom assertion",
    });
    expect(unknown.category).toBe("UNKNOWN");
    expect(unknown.confidence).toBe("LOW");
  });

  test("normalizes dynamic values into deterministic failure fingerprints", () => {
    const msgA =
      "\x1b[31mError:\x1b[39m Account 13579 transfer $250.00 failed for mg_user_abc123 at 2026-12-27T07:01:02.123Z";
    const msgB =
      "Error: Account 98765 transfer $99.50 failed for mg_user_xyz999 at 2026-12-27T08:15:30.000Z";

    expect(normalizeErrorForFingerprint(msgA)).toBe(normalizeErrorForFingerprint(msgB));

    const fpA = generateFailureFingerprint({
      category: "FINANCIAL_ASSERTION",
      testId: "mg-123",
      errorMessage: msgA,
      errorLocation: { file: "automation/tests/ui/transfer.spec.ts", line: 42, column: 5 },
    });
    const fpB = generateFailureFingerprint({
      category: "FINANCIAL_ASSERTION",
      testId: "mg-123",
      errorMessage: msgB,
      errorLocation: { file: "automation/tests/ui/transfer.spec.ts", line: 42, column: 5 },
    });
    expect(fpA).toBe(fpB);
    expect(fpA).toMatch(/^fp-[a-f0-9]{16}$/);
  });

  test("sanitizes secrets, cookies, URLs, and bounds oversized diagnostic strings", () => {
    const raw =
      "Authorization: Bearer abc.def.ghi JSESSIONID=SECRET12345 https://alice:SuperSecret@parabank.parasoft.com/parabank/ password=MyPassword1!";
    const sanitized = sanitizeDiagnosticText(raw);
    expect(sanitized).not.toContain("abc.def.ghi");
    expect(sanitized).not.toContain("SECRET12345");
    expect(sanitized).not.toContain("SuperSecret");
    expect(sanitized).not.toContain("MyPassword1!");

    const longObj = sanitizeDiagnosticValue({ note: "x".repeat(500) }, 50);
    expect(longObj.note.length).toBeLessThan(100);
    expect(longObj.note).toContain("[truncated");
  });

  test("persists history safely, quarantines corrupted files, prevents duplicates, and merges shards", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "mg-history-"));
    try {
      const historyFile = path.join(tmpDir, "history.json");
      const corruptDir = path.join(tmpDir, "corrupt");

      fs.writeFileSync(historyFile, "{ invalid json", "utf-8");
      const corruptedLoad = loadHistoryStore(historyFile, corruptDir);
      expect(corruptedLoad.store.executions).toHaveLength(0);
      expect(corruptedLoad.warnings).toHaveLength(1);
      expect(fs.readdirSync(corruptDir)).toHaveLength(1);

      const e1 = makeExecution({ executionId: "run-1", runTimestamp: "2026-12-27T01:00:00.000Z" });
      const e2 = makeExecution({ executionId: "run-2", runTimestamp: "2026-12-27T02:00:00.000Z" });
      expect(appendExecutionToHistory(e1, { filePath: historyFile }).added).toBe(true);
      expect(appendExecutionToHistory(e1, { filePath: historyFile }).duplicate).toBe(true);
      expect(appendExecutionToHistory(e2, { filePath: historyFile }).totalExecutions).toBe(2);
      expect(pruneHistoryStore(historyFile, 1).removedCount).toBe(1);

      const shard1File = path.join(tmpDir, "run-shard-1-of-2.json");
      fs.writeFileSync(
        shard1File,
        JSON.stringify(makeExecution({ executionId: "run-s1", shardIndex: 1, shardTotal: 2 })),
        "utf-8",
      );
      const mergeResult = mergeShardExecutions([shard1File], "merged-run", 2);
      expect(mergeResult.missingShards).toEqual([2]);
      expect(mergeResult.mergedRecord.incompleteReason).toContain("Missing reliability records");
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  test("computes zero-denominator-safe metrics, flakiness states, quarantine advice, and release gates", () => {
    expect(formatMetricPercentage(0, 0)).toBe("N/A");
    const emptyMetrics = computeExecutionMetrics([]);
    expect(emptyMetrics.firstAttemptPassRateFormatted).toBe("N/A");
    expect(emptyMetrics.retryRecoveryRateFormatted).toBe("N/A");

    // Build 5 runs for test-1 (1 retry recovery, 1 failure, 3 passes -> 40% unstable >= 20%)
    const runs: ExecutionRecord[] = [0, 1, 2, 3, 4].map((idx) => {
      const ts = `2026-12-27T0${idx}:00:00.000Z`;
      if (idx === 1) {
        return makeExecution({
          executionId: `r-${idx}`,
          runTimestamp: ts,
          summary: {
            totalTests: 1,
            totalAttempts: 2,
            passedFirstAttempt: 0,
            passedAfterRetry: 1,
            failed: 0,
            skipped: 0,
            timedOut: 0,
            interrupted: 0,
            flakyRecoveredTests: 1,
            durationMs: 2000,
          },
          attempts: [
            makeAttempt({ status: "failed", retry: 0, errorMessage: "TimeoutError" }),
            makeAttempt({ status: "passed", retry: 1 }),
          ],
        });
      }
      if (idx === 2) {
        return makeExecution({
          executionId: `r-${idx}`,
          runTimestamp: ts,
          status: "failed",
          summary: {
            totalTests: 1,
            totalAttempts: 1,
            passedFirstAttempt: 0,
            passedAfterRetry: 0,
            failed: 1,
            skipped: 0,
            timedOut: 0,
            interrupted: 0,
            flakyRecoveredTests: 0,
            durationMs: 1000,
          },
          attempts: [
            makeAttempt({
              status: "failed",
              retry: 0,
              errorMessage: "Balance mismatch",
              classification: {
                category: "FINANCIAL_ASSERTION",
                confidence: "HIGH",
                ruleId: "FIN-001",
                reasoning: "Mismatch",
              },
              fingerprint: "fp-fin-1",
            }),
          ],
        });
      }
      return makeExecution({ executionId: `r-${idx}`, runTimestamp: ts });
    });

    const flakiness = analyzeTestFlakiness(runs, 5);
    expect(flakiness[0]?.flakinessState).toBe("HISTORICALLY_UNSTABLE");

    const quarantine = evaluateQuarantineRecommendations(flakiness);
    expect(quarantine[0]?.action).toBe("QUARANTINE_CANDIDATE");
    expect(quarantine[0]?.advisoryOnly).toBe(true);

    const comparison = compareExecutions(runs[0]!, runs[2]!);
    expect(comparison.newFailures).toEqual(["mg-test-1"]);

    expect(evaluateReleaseConfidence(runs[0]!).decision).toBe("PASS");
    expect(evaluateReleaseConfidence(runs[1]!).decision).toBe("REVIEW_REQUIRED");
    expect(evaluateReleaseConfidence(runs[2]!).decision).toBe("FAIL");

    const incomplete = makeExecution({ incompleteReason: "Missing shard 2" });
    expect(evaluateReleaseConfidence(incomplete).decision).toBe("INCOMPLETE");
  });

  test("generates XSS-safe static HTML dashboard and deterministic IDs", () => {
    const id1 = buildStableTestId("chromium", "a/b.spec.ts", ["", "chromium", "Suite", "Test"]);
    const id2 = buildStableTestId("chromium", "a/b.spec.ts", ["", "chromium", "Suite", "Test"]);
    expect(id1).toBe(id2);
    expect(buildExecutionId("ci-99", 1, 2)).toBe("ci-99-shard-1-of-2");

    expect(escapeHtml('<script>alert("xss")</script>')).toBe(
      "&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;",
    );

    const xssExec = makeExecution({
      attempts: [makeAttempt({ title: '<img src=x onerror="alert(1)">' })],
    });
    const html = generateReliabilityDashboardHtml([xssExec]);
    expect(html).not.toContain("<script>alert");
    expect(html).toContain("MerchantGuard Reliability &amp; Failure Intelligence Dashboard");
  });
});
