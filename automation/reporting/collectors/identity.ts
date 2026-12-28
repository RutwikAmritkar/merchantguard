import crypto from "node:crypto";
import path from "node:path";

export function buildExecutionId(
  configuredExecutionId?: string,
  shardIndex?: number,
  shardTotal?: number,
): string {
  const base =
    configuredExecutionId && configuredExecutionId !== "local-run"
      ? configuredExecutionId
      : `local-${new Date().toISOString().replace(/[:.]/g, "-")}-${crypto.randomBytes(3).toString("hex")}`;

  if (shardIndex !== undefined && shardTotal !== undefined) {
    return `${base}-shard-${shardIndex}-of-${shardTotal}`;
  }
  return base;
}

export function normalizeRelativeTestFile(
  filePath: string,
  rootDir: string = process.cwd(),
): string {
  const rel = path.relative(rootDir, filePath);
  return (rel || filePath).replace(/\\/g, "/");
}

export function buildStableTestId(
  projectName: string,
  relativeFile: string,
  titlePath: readonly string[],
): string {
  const normalizedKey = `${projectName}::${relativeFile}::${titlePath.join(" > ")}`;
  const hash = crypto.createHash("sha256").update(normalizedKey).digest("hex").slice(0, 16);
  return `mg-${hash}`;
}

export function buildAttemptId(executionId: string, testId: string, retry: number): string {
  return `${executionId}::${testId}::r${retry}`;
}
