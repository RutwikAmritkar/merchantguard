import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import {
  ExecutionRecordSchema,
  RELIABILITY_SCHEMA_VERSION,
  type AttemptRecord,
  type ExecutionRecord,
  type ExecutionSummary,
} from "../models/execution-record.js";
import { ARTIFACT_RETENTION_POLICY } from "../../diagnostics/diagnostic-collector.js";

export const DEFAULT_RELIABILITY_DIR = "artifacts/reliability";
export const DEFAULT_HISTORY_FILE = "artifacts/history/execution-history.json";
export const DEFAULT_HISTORY_CORRUPT_DIR = "artifacts/history/corrupt";

export const HistoryStoreSchema = z.object({
  schemaVersion: z.literal(RELIABILITY_SCHEMA_VERSION),
  updatedAt: z.string(),
  executions: z.array(ExecutionRecordSchema),
});

export type HistoryStore = z.infer<typeof HistoryStoreSchema>;

export interface HistoryLoadResult {
  readonly store: HistoryStore;
  readonly warnings: readonly string[];
}

function createEmptyStore(): HistoryStore {
  return {
    schemaVersion: RELIABILITY_SCHEMA_VERSION,
    updatedAt: new Date().toISOString(),
    executions: [],
  };
}

export function loadHistoryStore(
  filePath: string = DEFAULT_HISTORY_FILE,
  corruptDir: string = DEFAULT_HISTORY_CORRUPT_DIR,
): HistoryLoadResult {
  const resolved = path.resolve(filePath);
  if (!fs.existsSync(resolved)) {
    return { store: createEmptyStore(), warnings: [] };
  }

  try {
    const rawText = fs.readFileSync(resolved, "utf-8");
    const parsedJson: unknown = JSON.parse(rawText);
    const validated = HistoryStoreSchema.safeParse(parsedJson);
    if (!validated.success) {
      throw new Error(validated.error.issues.map((i) => i.message).join("; "));
    }
    return { store: validated.data, warnings: [] };
  } catch (err) {
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    const quarantineDir = path.resolve(corruptDir);
    fs.mkdirSync(quarantineDir, { recursive: true });
    const quarantinePath = path.join(quarantineDir, `${path.basename(filePath)}.corrupt-${stamp}`);
    try {
      fs.renameSync(resolved, quarantinePath);
    } catch {
      // Best-effort quarantine
    }
    const reason = err instanceof Error ? err.message : String(err);
    return {
      store: createEmptyStore(),
      warnings: [`Quarantined corrupted history store to '${quarantinePath}': ${reason}`],
    };
  }
}

export function saveHistoryStore(
  store: HistoryStore,
  filePath: string = DEFAULT_HISTORY_FILE,
): void {
  const resolved = path.resolve(filePath);
  fs.mkdirSync(path.dirname(resolved), { recursive: true });
  const tempPath = `${resolved}.tmp-${process.pid}`;
  fs.writeFileSync(tempPath, JSON.stringify(store, null, 2), "utf-8");
  fs.renameSync(tempPath, resolved);
}

export interface AppendHistoryResult {
  readonly added: boolean;
  readonly duplicate: boolean;
  readonly totalExecutions: number;
  readonly warnings: readonly string[];
}

export function appendExecutionToHistory(
  record: ExecutionRecord,
  options: {
    readonly filePath?: string;
    readonly corruptDir?: string;
    readonly maxRuns?: number;
  } = {},
): AppendHistoryResult {
  const filePath = options.filePath ?? DEFAULT_HISTORY_FILE;
  const maxRuns = options.maxRuns ?? ARTIFACT_RETENTION_POLICY.maxHistoryRuns;
  const { store, warnings } = loadHistoryStore(filePath, options.corruptDir);

  if (store.executions.some((e) => e.executionId === record.executionId)) {
    return {
      added: false,
      duplicate: true,
      totalExecutions: store.executions.length,
      warnings: [...warnings, `Duplicate executionId '${record.executionId}' skipped.`],
    };
  }

  const nextExecutions = [...store.executions, record]
    .sort((a, b) => a.runTimestamp.localeCompare(b.runTimestamp))
    .slice(-maxRuns);

  saveHistoryStore(
    {
      schemaVersion: RELIABILITY_SCHEMA_VERSION,
      updatedAt: new Date().toISOString(),
      executions: nextExecutions,
    },
    filePath,
  );

  return {
    added: true,
    duplicate: false,
    totalExecutions: nextExecutions.length,
    warnings,
  };
}

export function pruneHistoryStore(
  filePath: string = DEFAULT_HISTORY_FILE,
  maxRuns: number = ARTIFACT_RETENTION_POLICY.maxHistoryRuns,
): { readonly beforeCount: number; readonly afterCount: number; readonly removedCount: number } {
  const { store } = loadHistoryStore(filePath);
  const beforeCount = store.executions.length;
  const pruned = store.executions
    .slice()
    .sort((a, b) => a.runTimestamp.localeCompare(b.runTimestamp))
    .slice(-maxRuns);

  if (pruned.length !== beforeCount) {
    saveHistoryStore(
      {
        schemaVersion: RELIABILITY_SCHEMA_VERSION,
        updatedAt: new Date().toISOString(),
        executions: pruned,
      },
      filePath,
    );
  }

  return {
    beforeCount,
    afterCount: pruned.length,
    removedCount: beforeCount - pruned.length,
  };
}

export function summarizeAttempts(
  attempts: readonly AttemptRecord[],
  durationMs: number,
): ExecutionSummary {
  const byTest = new Map<string, AttemptRecord[]>();
  for (const attempt of attempts) {
    const list = byTest.get(attempt.testId) ?? [];
    list.push(attempt);
    byTest.set(attempt.testId, list);
  }

  let passedFirstAttempt = 0;
  let passedAfterRetry = 0;
  let failed = 0;
  let skipped = 0;
  let timedOut = 0;
  let interrupted = 0;

  for (const testAttempts of byTest.values()) {
    const sorted = testAttempts.slice().sort((a, b) => a.retry - b.retry);
    const finalAttempt = sorted[sorted.length - 1];
    if (!finalAttempt) continue;

    if (finalAttempt.status === finalAttempt.expectedStatus) {
      if (finalAttempt.status === "skipped") {
        skipped++;
      } else if (finalAttempt.retry === 0) {
        passedFirstAttempt++;
      } else {
        passedAfterRetry++;
      }
    } else if (finalAttempt.status === "timedOut") {
      timedOut++;
    } else if (finalAttempt.status === "interrupted") {
      interrupted++;
    } else if (finalAttempt.status === "skipped") {
      skipped++;
    } else {
      failed++;
    }
  }

  return {
    totalTests: byTest.size,
    totalAttempts: attempts.length,
    passedFirstAttempt,
    passedAfterRetry,
    failed,
    skipped,
    timedOut,
    interrupted,
    flakyRecoveredTests: passedAfterRetry,
    durationMs,
  };
}

export interface ShardMergeResult {
  readonly mergedRecord: ExecutionRecord;
  readonly missingShards: readonly number[];
  readonly warnings: readonly string[];
}

export function mergeShardExecutions(
  shardFilePaths: readonly string[],
  mergedExecutionId: string,
  expectedShardTotal?: number,
): ShardMergeResult {
  const loaded: ExecutionRecord[] = [];
  const warnings: string[] = [];

  for (const file of shardFilePaths) {
    const resolved = path.resolve(file);
    if (!fs.existsSync(resolved)) {
      warnings.push(`Shard reliability file not found: '${file}'`);
      continue;
    }
    try {
      const raw: unknown = JSON.parse(fs.readFileSync(resolved, "utf-8"));
      const parsed = ExecutionRecordSchema.safeParse(raw);
      if (parsed.success) {
        loaded.push(parsed.data);
      } else {
        warnings.push(`Invalid shard record in '${file}'`);
      }
    } catch {
      warnings.push(`Unreadable shard record in '${file}'`);
    }
  }

  const totalShards = expectedShardTotal ?? loaded[0]?.shardTotal ?? loaded.length;
  const seenShards = new Set(
    loaded.map((r) => r.shardIndex).filter((idx): idx is number => idx !== undefined),
  );
  const missingShards: number[] = [];
  for (let i = 1; i <= totalShards; i++) {
    if (!seenShards.has(i)) {
      missingShards.push(i);
    }
  }

  const allAttempts = loaded.flatMap((r) => r.attempts);
  const totalDuration = loaded.reduce((max, r) => Math.max(max, r.summary.durationMs), 0);
  const summary = summarizeAttempts(allAttempts, totalDuration);

  let status: ExecutionRecord["status"] = "passed";
  if (loaded.some((r) => r.status === "interrupted")) {
    status = "interrupted";
  } else if (loaded.some((r) => r.status === "timedout")) {
    status = "timedout";
  } else if (
    summary.failed > 0 ||
    summary.timedOut > 0 ||
    loaded.some((r) => r.status === "failed")
  ) {
    status = "failed";
  }

  const incompleteReason =
    missingShards.length > 0
      ? `Missing reliability records for shard(s): ${missingShards.join(", ")} of ${totalShards}`
      : loaded.find((r) => r.incompleteReason)?.incompleteReason;

  const first = loaded[0];
  const mergedRecord: ExecutionRecord = {
    schemaVersion: RELIABILITY_SCHEMA_VERSION,
    executionId: mergedExecutionId,
    runTimestamp: first?.runTimestamp ?? new Date().toISOString(),
    targetEnv: first?.targetEnv ?? "ci",
    branch: first?.branch,
    commitSha: first?.commitSha,
    ciRunUrl: first?.ciRunUrl,
    workers: loaded.reduce((sum, r) => sum + r.workers, 0) || 1,
    maxRetries: first?.maxRetries ?? 0,
    status,
    incompleteReason,
    summary,
    attempts: allAttempts,
  };

  return { mergedRecord, missingShards, warnings };
}
