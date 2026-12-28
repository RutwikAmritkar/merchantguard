import crypto from "node:crypto";
import type { ErrorLocation, FailureCategory } from "../models/execution-record.js";

const ANSI_ESCAPE_REGEX = new RegExp(`${String.fromCharCode(27)}\\[[0-9;]*m`, "g");

export function normalizeErrorForFingerprint(errorMessage: string): string {
  return errorMessage
    .replace(ANSI_ESCAPE_REGEX, "")
    .replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi, "<UUID>")
    .replace(/\b\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z?\b/g, "<TIMESTAMP>")
    .replace(/\bmg_[a-z0-9_]+\b/gi, "<SYNTHETIC_USER>")
    .replace(/\$[0-9,]+(?:\.\d{2})?/g, "<AMOUNT>")
    .replace(/\b\d{5,}\b/g, "<ID>")
    .replace(/:\d+:\d+\b/g, ":<LINE>:<COL>")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 400);
}

export function generateFailureFingerprint(input: {
  readonly category: FailureCategory;
  readonly testId: string;
  readonly errorMessage?: string;
  readonly errorLocation?: ErrorLocation;
}): string {
  const normalizedMsg = normalizeErrorForFingerprint(input.errorMessage ?? "unknown-error");
  const locationPart = input.errorLocation
    ? `${input.errorLocation.file.replace(/\\/g, "/")}:${input.errorLocation.line}`
    : input.testId;

  const payload = `${input.category}::${locationPart}::${normalizedMsg}`;
  const hash = crypto.createHash("sha256").update(payload).digest("hex").slice(0, 16);
  return `fp-${hash}`;
}
