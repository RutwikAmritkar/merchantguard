import type {
  AttemptRecord,
  ExecutionRecord,
  FailureCategory,
} from "../models/execution-record.js";

export type FlakinessState =
  | "STABLE_PASS"
  | "RETRY_RECOVERED"
  | "HISTORICALLY_UNSTABLE"
  | "CONSISTENT_FAIL"
  | "INSUFFICIENT_HISTORY";

export interface TestReliabilityStats {
  readonly testId: string;
  readonly title: string;
  readonly projectName: string;
  readonly file: string;
  readonly totalRuns: number;
  readonly passedFirstAttemptCount: number;
  readonly passedAfterRetryCount: number;
  readonly failedCount: number;
  readonly flakinessRate: number | null;
  readonly flakinessState: FlakinessState;
  readonly latestStatus: AttemptRecord["status"];
  readonly latestFingerprint?: string;
  readonly latestCategory?: FailureCategory;
  readonly consecutiveFailures: number;
}

export interface FingerprintCluster {
  readonly fingerprint: string;
  readonly category: FailureCategory;
  readonly count: number;
  readonly affectedTestIds: readonly string[];
  readonly sampleMessage: string;
}

export interface ReliabilityMetricsSummary {
  readonly totalExecutions: number;
  readonly totalTestsEvaluated: number;
  readonly totalAttempts: number;
  readonly passedFirstAttempt: number;
  readonly passedAfterRetry: number;
  readonly failed: number;
  readonly skipped: number;
  readonly firstAttemptPassRate: number | null;
  readonly firstAttemptPassRateFormatted: string;
  readonly finalPassRate: number | null;
  readonly finalPassRateFormatted: string;
  readonly retryRecoveryRate: number | null;
  readonly retryRecoveryRateFormatted: string;
  readonly categoryBreakdown: Record<FailureCategory, number>;
  readonly topFingerprints: readonly FingerprintCluster[];
}

export function formatMetricPercentage(numerator: number, denominator: number): string {
  if (denominator <= 0) {
    return "N/A";
  }
  return `${((numerator / denominator) * 100).toFixed(2)}%`;
}

function createEmptyCategoryBreakdown(): Record<FailureCategory, number> {
  return {
    ENVIRONMENT_OUTAGE: 0,
    TEST_DATA_OR_STATE: 0,
    AUTH_OR_SESSION: 0,
    CONTRACT_OR_SCHEMA: 0,
    FINANCIAL_ASSERTION: 0,
    LOCATOR_OR_UI_CHANGE: 0,
    TIMEOUT_OR_LATENCY: 0,
    NETWORK_OR_TRANSIENT: 0,
    UNKNOWN: 0,
  };
}

export function computeExecutionMetrics(
  executions: readonly ExecutionRecord[],
): ReliabilityMetricsSummary {
  let totalTestsEvaluated = 0;
  let totalAttempts = 0;
  let passedFirstAttempt = 0;
  let passedAfterRetry = 0;
  let failed = 0;
  let skipped = 0;

  const categoryBreakdown = createEmptyCategoryBreakdown();
  const fpMap = new Map<
    string,
    { category: FailureCategory; count: number; tests: Set<string>; sampleMessage: string }
  >();

  for (const exec of executions) {
    totalTestsEvaluated += exec.summary.totalTests;
    totalAttempts += exec.summary.totalAttempts;
    passedFirstAttempt += exec.summary.passedFirstAttempt;
    passedAfterRetry += exec.summary.passedAfterRetry;
    failed += exec.summary.failed + exec.summary.timedOut;
    skipped += exec.summary.skipped;

    for (const attempt of exec.attempts) {
      if (attempt.classification && attempt.status !== attempt.expectedStatus) {
        categoryBreakdown[attempt.classification.category]++;
        if (attempt.fingerprint) {
          const existing = fpMap.get(attempt.fingerprint) ?? {
            category: attempt.classification.category,
            count: 0,
            tests: new Set<string>(),
            sampleMessage: attempt.errorMessage ?? "No error message",
          };
          existing.count++;
          existing.tests.add(attempt.testId);
          fpMap.set(attempt.fingerprint, existing);
        }
      }
    }
  }

  const activeTests = passedFirstAttempt + passedAfterRetry + failed;
  const finalPassed = passedFirstAttempt + passedAfterRetry;
  const retriedOrFailed = passedAfterRetry + failed;

  const topFingerprints: FingerprintCluster[] = [...fpMap.entries()]
    .map(([fingerprint, info]) => ({
      fingerprint,
      category: info.category,
      count: info.count,
      affectedTestIds: [...info.tests],
      sampleMessage: info.sampleMessage,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  return {
    totalExecutions: executions.length,
    totalTestsEvaluated,
    totalAttempts,
    passedFirstAttempt,
    passedAfterRetry,
    failed,
    skipped,
    firstAttemptPassRate: activeTests > 0 ? passedFirstAttempt / activeTests : null,
    firstAttemptPassRateFormatted: formatMetricPercentage(passedFirstAttempt, activeTests),
    finalPassRate: activeTests > 0 ? finalPassed / activeTests : null,
    finalPassRateFormatted: formatMetricPercentage(finalPassed, activeTests),
    retryRecoveryRate: retriedOrFailed > 0 ? passedAfterRetry / retriedOrFailed : null,
    retryRecoveryRateFormatted: formatMetricPercentage(passedAfterRetry, retriedOrFailed),
    categoryBreakdown,
    topFingerprints,
  };
}

export function analyzeTestFlakiness(
  executions: readonly ExecutionRecord[],
  minRunsForStability: number = 5,
): readonly TestReliabilityStats[] {
  const orderedExecs = executions
    .slice()
    .sort((a, b) => a.runTimestamp.localeCompare(b.runTimestamp));

  const perTest = new Map<
    string,
    {
      title: string;
      projectName: string;
      file: string;
      outcomes: Array<{
        finalStatus: AttemptRecord["status"];
        passedFirst: boolean;
        passedRetry: boolean;
        failedFinal: boolean;
        fingerprint?: string;
        category?: FailureCategory;
      }>;
    }
  >();

  for (const exec of orderedExecs) {
    const byTest = new Map<string, AttemptRecord[]>();
    for (const attempt of exec.attempts) {
      const list = byTest.get(attempt.testId) ?? [];
      list.push(attempt);
      byTest.set(attempt.testId, list);
    }

    for (const [testId, attempts] of byTest.entries()) {
      const sorted = attempts.slice().sort((a, b) => a.retry - b.retry);
      const finalAttempt = sorted[sorted.length - 1];
      if (!finalAttempt || finalAttempt.status === "skipped") continue;

      const passed = finalAttempt.status === finalAttempt.expectedStatus;
      const passedFirst = passed && finalAttempt.retry === 0;
      const passedRetry = passed && finalAttempt.retry > 0;
      const failedFinal = !passed;
      const failedAttempt = sorted.find((a) => a.status !== a.expectedStatus);

      const entry = perTest.get(testId) ?? {
        title: finalAttempt.title,
        projectName: finalAttempt.projectName,
        file: finalAttempt.file,
        outcomes: [],
      };
      entry.outcomes.push({
        finalStatus: finalAttempt.status,
        passedFirst,
        passedRetry,
        failedFinal,
        fingerprint: failedAttempt?.fingerprint,
        category: failedAttempt?.classification?.category,
      });
      perTest.set(testId, entry);
    }
  }

  const results: TestReliabilityStats[] = [];
  for (const [testId, data] of perTest.entries()) {
    const totalRuns = data.outcomes.length;
    const passedFirstAttemptCount = data.outcomes.filter((o) => o.passedFirst).length;
    const passedAfterRetryCount = data.outcomes.filter((o) => o.passedRetry).length;
    const failedCount = data.outcomes.filter((o) => o.failedFinal).length;
    const latest = data.outcomes[data.outcomes.length - 1];
    if (!latest) continue;

    let consecutiveFailures = 0;
    for (let i = data.outcomes.length - 1; i >= 0; i--) {
      if (data.outcomes[i]?.failedFinal) {
        consecutiveFailures++;
      } else {
        break;
      }
    }

    const unstableEvents = passedAfterRetryCount + failedCount;
    const flakinessRate = totalRuns > 0 ? unstableEvents / totalRuns : null;

    let flakinessState: FlakinessState;
    if (passedAfterRetryCount > 0 && latest.passedRetry) {
      flakinessState = "RETRY_RECOVERED";
    } else if (totalRuns < minRunsForStability) {
      flakinessState = "INSUFFICIENT_HISTORY";
    } else if (failedCount === totalRuns) {
      flakinessState = "CONSISTENT_FAIL";
    } else if (unstableEvents > 0) {
      flakinessState = "HISTORICALLY_UNSTABLE";
    } else {
      flakinessState = "STABLE_PASS";
    }

    results.push({
      testId,
      title: data.title,
      projectName: data.projectName,
      file: data.file,
      totalRuns,
      passedFirstAttemptCount,
      passedAfterRetryCount,
      failedCount,
      flakinessRate,
      flakinessState,
      latestStatus: latest.finalStatus,
      latestFingerprint: latest.fingerprint,
      latestCategory: latest.category,
      consecutiveFailures,
    });
  }

  return results.sort((a, b) => (b.flakinessRate ?? 0) - (a.flakinessRate ?? 0));
}

export interface ExecutionComparison {
  readonly baselineExecutionId: string;
  readonly currentExecutionId: string;
  readonly newFailures: readonly string[];
  readonly resolvedFailures: readonly string[];
  readonly persistentFailures: readonly string[];
  readonly durationDeltaMs: number;
}

export function compareExecutions(
  baseline: ExecutionRecord,
  current: ExecutionRecord,
): ExecutionComparison {
  const getFailedTestIds = (rec: ExecutionRecord): Set<string> => {
    const byTest = new Map<string, AttemptRecord[]>();
    for (const a of rec.attempts) {
      const list = byTest.get(a.testId) ?? [];
      list.push(a);
      byTest.set(a.testId, list);
    }
    const failed = new Set<string>();
    for (const [id, list] of byTest.entries()) {
      const final = list
        .slice()
        .sort((a, b) => a.retry - b.retry)
        .pop();
      if (final && final.status !== final.expectedStatus && final.status !== "skipped") {
        failed.add(id);
      }
    }
    return failed;
  };

  const baseFailed = getFailedTestIds(baseline);
  const currFailed = getFailedTestIds(current);

  const newFailures = [...currFailed].filter((id) => !baseFailed.has(id));
  const resolvedFailures = [...baseFailed].filter((id) => !currFailed.has(id));
  const persistentFailures = [...currFailed].filter((id) => baseFailed.has(id));

  return {
    baselineExecutionId: baseline.executionId,
    currentExecutionId: current.executionId,
    newFailures,
    resolvedFailures,
    persistentFailures,
    durationDeltaMs: current.summary.durationMs - baseline.summary.durationMs,
  };
}
