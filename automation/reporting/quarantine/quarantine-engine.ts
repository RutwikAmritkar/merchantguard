import type { FailureCategory } from "../models/execution-record.js";
import type { TestReliabilityStats } from "../analytics/reliability-analytics.js";

export interface QuarantinePolicy {
  readonly minRuns: number;
  readonly instabilityThresholdRate: number;
  readonly consecutiveFailuresForQuarantine: number;
  readonly defaultExpiryDays: number;
}

export const DEFAULT_QUARANTINE_POLICY: QuarantinePolicy = {
  minRuns: 5,
  instabilityThresholdRate: 0.2,
  consecutiveFailuresForQuarantine: 3,
  defaultExpiryDays: 14,
};

export interface QuarantineRecommendation {
  readonly testId: string;
  readonly title: string;
  readonly projectName: string;
  readonly action: "QUARANTINE_CANDIDATE" | "MONITOR";
  readonly advisoryOnly: true;
  readonly reason: string;
  readonly owner: string;
  readonly expiresAt: string;
  readonly latestCategory?: FailureCategory;
  readonly latestFingerprint?: string;
}

export function evaluateQuarantineRecommendations(
  stats: readonly TestReliabilityStats[],
  policy: QuarantinePolicy = DEFAULT_QUARANTINE_POLICY,
  referenceDate: Date = new Date(),
): readonly QuarantineRecommendation[] {
  const expiresAt = new Date(
    referenceDate.getTime() + policy.defaultExpiryDays * 24 * 60 * 60 * 1000,
  ).toISOString();

  const recommendations: QuarantineRecommendation[] = [];

  for (const test of stats) {
    if (test.totalRuns < policy.minRuns) {
      if (test.passedAfterRetryCount > 0) {
        recommendations.push({
          testId: test.testId,
          title: test.title,
          projectName: test.projectName,
          action: "MONITOR",
          advisoryOnly: true,
          reason: `Retry recovery observed (${test.passedAfterRetryCount}x), but history (${test.totalRuns}/${policy.minRuns} runs) is below quarantine threshold.`,
          owner: "qa-automation",
          expiresAt,
          latestCategory: test.latestCategory,
          latestFingerprint: test.latestFingerprint,
        });
      }
      continue;
    }

    const rate = test.flakinessRate ?? 0;
    const isUnstable = rate >= policy.instabilityThresholdRate;
    const isConsecutiveFail = test.consecutiveFailures >= policy.consecutiveFailuresForQuarantine;

    if (isUnstable || isConsecutiveFail) {
      recommendations.push({
        testId: test.testId,
        title: test.title,
        projectName: test.projectName,
        action: "QUARANTINE_CANDIDATE",
        advisoryOnly: true,
        reason: isConsecutiveFail
          ? `${test.consecutiveFailures} consecutive failures across ${test.totalRuns} runs.`
          : `Instability rate ${(rate * 100).toFixed(1)}% exceeds ${(policy.instabilityThresholdRate * 100).toFixed(0)}% threshold over ${test.totalRuns} runs.`,
        owner: "qa-automation",
        expiresAt,
        latestCategory: test.latestCategory,
        latestFingerprint: test.latestFingerprint,
      });
    }
  }

  return recommendations;
}
