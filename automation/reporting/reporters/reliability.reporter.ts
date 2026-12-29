import fs from "node:fs";
import path from "node:path";
import type {
  FullConfig,
  FullResult,
  Reporter,
  Suite,
  TestCase,
  TestResult,
} from "@playwright/test/reporter";
import { envConfig } from "../../config/environment.js";
import { extractDiagnosticSummary } from "../../diagnostics/diagnostic-collector.js";
import { classifyFailure } from "../classifiers/failure-classifier.js";
import {
  buildAttemptId,
  buildExecutionId,
  buildStableTestId,
  normalizeRelativeTestFile,
} from "../collectors/identity.js";
import { generateFailureFingerprint } from "../fingerprints/fingerprint.js";
import {
  appendExecutionToHistory,
  DEFAULT_HISTORY_FILE,
  DEFAULT_RELIABILITY_DIR,
  loadHistoryStore,
  summarizeAttempts,
} from "../history/history-store.js";
import {
  ExecutionRecordSchema,
  RELIABILITY_SCHEMA_VERSION,
  type AttemptRecord,
  type ExecutionRecord,
} from "../models/execution-record.js";
import { evaluateReleaseConfidence } from "../analytics/release-gate.js";
import { analyzeTestFlakiness } from "../analytics/reliability-analytics.js";
import { evaluateQuarantineRecommendations } from "../quarantine/quarantine-engine.js";
import {
  generateMarkdownSummary,
  writeReliabilityDashboard,
} from "../dashboard/dashboard-generator.js";
import { sanitizeDiagnosticText, sanitizeDiagnosticValue } from "../sanitizers/secret-sanitizer.js";

export interface ReliabilityReporterOptions {
  readonly outputDir?: string;
  readonly historyFile?: string;
  readonly summaryDir?: string;
  readonly dashboardFile?: string;
  readonly skipHistory?: boolean;
}

export class ReliabilityReporter implements Reporter {
  private readonly outputDir: string;
  private readonly historyFile: string;
  private readonly summaryDir: string;
  private readonly dashboardFile: string;
  private readonly skipHistory: boolean;

  private executionId = "";
  private runStartMs = 0;
  private runTimestamp = "";
  private workers = 1;
  private maxRetries = 0;
  private shardIndex: number | undefined;
  private shardTotal: number | undefined;
  private readonly attempts: AttemptRecord[] = [];
  private incompleteReason: string | undefined;

  constructor(options: ReliabilityReporterOptions = {}) {
    this.outputDir = options.outputDir ?? DEFAULT_RELIABILITY_DIR;
    this.historyFile = options.historyFile ?? DEFAULT_HISTORY_FILE;
    this.summaryDir = options.summaryDir ?? "artifacts/summaries";
    this.dashboardFile = options.dashboardFile ?? "artifacts/dashboard/index.html";
    this.skipHistory =
      options.skipHistory ??
      (process.env.MG_SKIP_HISTORY === "true" || process.env.PW_DIAGNOSTIC_LAB === "true");
  }

  onBegin(config: FullConfig, _suite: Suite): void {
    this.runStartMs = Date.now();
    this.runTimestamp = new Date().toISOString();
    this.workers = config.workers;
    this.maxRetries = config.projects[0]?.retries ?? envConfig.RETRIES;
    this.shardIndex = config.shard?.current ?? envConfig.SHARD_INDEX;
    this.shardTotal = config.shard?.total ?? envConfig.SHARD_TOTAL;
    this.executionId = buildExecutionId(envConfig.EXECUTION_ID, this.shardIndex, this.shardTotal);
  }

  onTestEnd(test: TestCase, result: TestResult): void {
    const titlePath = test.titlePath();
    const projectName = titlePath[1] ?? "default";
    const relativeFile = normalizeRelativeTestFile(test.location.file);
    const testId = buildStableTestId(projectName, relativeFile, titlePath);
    const suitePath = titlePath.slice(2, -1);

    const rawError = result.errors[0];
    const errorMessage = rawError?.message ? sanitizeDiagnosticText(rawError.message) : undefined;
    const errorStack = rawError?.stack ? sanitizeDiagnosticText(rawError.stack, 3000) : undefined;
    const errorLocation = rawError?.location
      ? {
          file: normalizeRelativeTestFile(rawError.location.file),
          line: rawError.location.line,
          column: rawError.location.column,
        }
      : undefined;

    const diagnostics = extractDiagnosticSummary(
      result.attachments,
      errorMessage,
      `${test.title} ${test.tags.join(" ")}`,
    );

    const isFailure = result.status !== test.expectedStatus && result.status !== "skipped";
    const classification = isFailure
      ? classifyFailure({
          status: result.status,
          errorMessage,
          errorStack,
          tags: test.tags,
          diagnostics,
        })
      : undefined;

    const fingerprint =
      isFailure && classification
        ? generateFailureFingerprint({
            category: classification.category,
            testId,
            errorMessage,
            errorLocation,
          })
        : undefined;

    const attempt: AttemptRecord = sanitizeDiagnosticValue({
      attemptId: buildAttemptId(this.executionId, testId, result.retry),
      testId,
      title: test.title,
      suitePath,
      projectName,
      file: relativeFile,
      line: test.location.line,
      tags: [...test.tags],
      annotations: test.annotations.map((a) => ({
        type: a.type,
        description: a.description,
      })),
      expectedStatus: test.expectedStatus,
      status: result.status,
      retry: result.retry,
      workerIndex: result.workerIndex,
      parallelIndex: result.parallelIndex,
      startTime: result.startTime.toISOString(),
      durationMs: result.duration,
      errorMessage,
      errorStack,
      errorLocation,
      classification,
      fingerprint,
      diagnostics,
    });

    this.attempts.push(attempt);
  }

  onError(error: { message?: string }): void {
    if (!this.incompleteReason && error.message) {
      this.incompleteReason = sanitizeDiagnosticText(error.message, 500);
    }
  }

  onEnd(result: FullResult): void {
    const durationMs = Math.max(0, Date.now() - this.runStartMs);
    const summary = summarizeAttempts(this.attempts, durationMs);

    const record: ExecutionRecord = ExecutionRecordSchema.parse({
      schemaVersion: RELIABILITY_SCHEMA_VERSION,
      executionId: this.executionId,
      runTimestamp: this.runTimestamp,
      targetEnv: envConfig.TARGET_ENV,
      branch: process.env.GITHUB_REF_NAME,
      commitSha: process.env.GITHUB_SHA,
      ciRunUrl:
        process.env.GITHUB_SERVER_URL && process.env.GITHUB_REPOSITORY && process.env.GITHUB_RUN_ID
          ? `${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}`
          : undefined,
      shardIndex: this.shardIndex,
      shardTotal: this.shardTotal,
      workers: this.workers,
      maxRetries: this.maxRetries,
      status: result.status,
      incompleteReason:
        result.status === "interrupted"
          ? (this.incompleteReason ?? "Playwright execution was interrupted.")
          : this.incompleteReason,
      summary,
      attempts: this.attempts,
    });

    try {
      const outDir = path.resolve(this.outputDir);
      fs.mkdirSync(outDir, { recursive: true });
      fs.writeFileSync(
        path.join(outDir, `${this.executionId}.json`),
        JSON.stringify(record, null, 2),
        "utf-8",
      );

      if (!this.skipHistory && this.shardIndex === undefined) {
        appendExecutionToHistory(record, { filePath: this.historyFile });
        const { store } = loadHistoryStore(this.historyFile);
        writeReliabilityDashboard(store.executions, this.dashboardFile);
      }

      const gate = evaluateReleaseConfidence(record);
      const quarantine = evaluateQuarantineRecommendations(analyzeTestFlakiness([record]));
      const mdSummary = generateMarkdownSummary(record, gate, quarantine);

      const sumDir = path.resolve(this.summaryDir);
      fs.mkdirSync(sumDir, { recursive: true });
      fs.writeFileSync(path.join(sumDir, `${this.executionId}.md`), mdSummary, "utf-8");
    } catch {
      // Never crash the Playwright test runner due to auxiliary reliability artifact I/O
    }
  }
}

export default ReliabilityReporter;
