import type { AttemptRecord, ExecutionRecord } from "../models/execution-record.js";
import {
  computeExecutionMetrics,
  type ReliabilityMetricsSummary,
} from "./reliability-analytics.js";

export type ReleaseGateDecision =
  "PASS" | "FAIL" | "REVIEW_REQUIRED" | "ENVIRONMENT_BLOCKED" | "INCOMPLETE";

export interface ReleaseGateEvaluation {
  readonly decision: ReleaseGateDecision;
  readonly reasons: readonly string[];
  readonly metrics: ReliabilityMetricsSummary;
  readonly criticalFailures: number;
  readonly environmentOutages: number;
  readonly flakyRecoveredTests: number;
}

const CRITICAL_CATEGORIES = new Set([
  "FINANCIAL_ASSERTION",
  "CONTRACT_OR_SCHEMA",
  "AUTH_OR_SESSION",
]);

const CRITICAL_TAGS = new Set(["@p0", "@smoke", "@financial"]);

export function evaluateReleaseConfidence(record: ExecutionRecord): ReleaseGateEvaluation {
  const metrics = computeExecutionMetrics([record]);
  const reasons: string[] = [];

  if (record.incompleteReason || record.status === "interrupted") {
    reasons.push(record.incompleteReason ?? "Execution was interrupted before completion.");
    return {
      decision: "INCOMPLETE",
      reasons,
      metrics,
      criticalFailures: 0,
      environmentOutages: 0,
      flakyRecoveredTests: record.summary.flakyRecoveredTests,
    };
  }

  const byTest = new Map<string, AttemptRecord[]>();
  for (const attempt of record.attempts) {
    const list = byTest.get(attempt.testId) ?? [];
    list.push(attempt);
    byTest.set(attempt.testId, list);
  }

  let criticalFailures = 0;
  let nonCriticalFailures = 0;
  let environmentOutages = 0;

  for (const attempts of byTest.values()) {
    const finalAttempt = attempts
      .slice()
      .sort((a, b) => a.retry - b.retry)
      .pop();
    if (
      !finalAttempt ||
      finalAttempt.status === finalAttempt.expectedStatus ||
      finalAttempt.status === "skipped"
    ) {
      continue;
    }
    const category = finalAttempt.classification?.category ?? "UNKNOWN";
    const hasCriticalTag = finalAttempt.tags.some((t) => CRITICAL_TAGS.has(t));

    if (category === "ENVIRONMENT_OUTAGE") {
      environmentOutages++;
    } else if (CRITICAL_CATEGORIES.has(category) || hasCriticalTag) {
      criticalFailures++;
    } else {
      nonCriticalFailures++;
    }
  }

  const totalFinalFailures = criticalFailures + nonCriticalFailures + environmentOutages;

  if (
    environmentOutages > 0 &&
    environmentOutages >= totalFinalFailures / 2 &&
    criticalFailures === 0
  ) {
    reasons.push(
      `Detected ${environmentOutages} environment outage failure(s) blocking reliable release verification.`,
    );
    return {
      decision: "ENVIRONMENT_BLOCKED",
      reasons,
      metrics,
      criticalFailures,
      environmentOutages,
      flakyRecoveredTests: record.summary.flakyRecoveredTests,
    };
  }

  if (criticalFailures > 0 || totalFinalFailures > 0) {
    if (criticalFailures > 0) {
      reasons.push(`${criticalFailures} critical/financial/contract/P0 test failure(s) detected.`);
    }
    if (nonCriticalFailures > 0) {
      reasons.push(`${nonCriticalFailures} non-critical test failure(s) detected.`);
    }
    if (environmentOutages > 0) {
      reasons.push(`${environmentOutages} environment outage failure(s) detected.`);
    }
    return {
      decision: "FAIL",
      reasons,
      metrics,
      criticalFailures,
      environmentOutages,
      flakyRecoveredTests: record.summary.flakyRecoveredTests,
    };
  }

  if (record.summary.flakyRecoveredTests > 0) {
    reasons.push(
      `${record.summary.flakyRecoveredTests} test(s) passed only after retry; engineering review recommended.`,
    );
    return {
      decision: "REVIEW_REQUIRED",
      reasons,
      metrics,
      criticalFailures: 0,
      environmentOutages: 0,
      flakyRecoveredTests: record.summary.flakyRecoveredTests,
    };
  }

  reasons.push(
    "All executed tests passed on the first attempt with zero critical or flaky signals.",
  );
  return {
    decision: "PASS",
    reasons,
    metrics,
    criticalFailures: 0,
    environmentOutages: 0,
    flakyRecoveredTests: 0,
  };
}
