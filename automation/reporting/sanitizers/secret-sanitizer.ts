import { maskSensitiveData, redactUrlCredentials } from "../../utils/logger.js";

const SECRET_TEXT_PATTERNS: ReadonlyArray<{ pattern: RegExp; replacement: string }> = [
  { pattern: /(https?:\/\/)[^:\s/@]+:[^@\s/]+@/gi, replacement: "$1[REDACTED]:[REDACTED]@" },
  { pattern: /(Bearer\s+)[A-Za-z0-9\-._~+/]+=*/gi, replacement: "$1[REDACTED]" },
  { pattern: /(Basic\s+)[A-Za-z0-9+/=]+/gi, replacement: "$1[REDACTED]" },
  { pattern: /(JSESSIONID=)[^;\s"']+/gi, replacement: "$1[REDACTED]" },
  {
    pattern:
      /((?:password|passwd|secret|token|ssn|apiKey|authorization|cookie)\s*[:=]\s*)[^\s,;'"&}]+/gi,
    replacement: "$1[REDACTED]",
  },
];

export const DEFAULT_MAX_STRING_LENGTH = 2000;
export const DEFAULT_MAX_ARRAY_LENGTH = 25;

export function sanitizeDiagnosticText(
  input: string,
  maxLength: number = DEFAULT_MAX_STRING_LENGTH,
): string {
  let sanitized = input;
  sanitized = sanitized.replace(/https?:\/\/[^\s"'<>]+/gi, (match) => redactUrlCredentials(match));
  for (const { pattern, replacement } of SECRET_TEXT_PATTERNS) {
    sanitized = sanitized.replace(pattern, replacement);
  }
  if (sanitized.length > maxLength) {
    return `${sanitized.slice(0, maxLength)}...[truncated ${sanitized.length - maxLength} chars]`;
  }
  return sanitized;
}

export function sanitizeDiagnosticValue<T>(
  value: T,
  maxStringLength: number = DEFAULT_MAX_STRING_LENGTH,
  maxArrayLength: number = DEFAULT_MAX_ARRAY_LENGTH,
): T {
  const masked = maskSensitiveData(value);
  return boundAndSanitizeNode(masked, maxStringLength, maxArrayLength) as T;
}

function boundAndSanitizeNode(
  node: unknown,
  maxStringLength: number,
  maxArrayLength: number,
  depth: number = 0,
): unknown {
  if (depth > 8) {
    return "[TRUNCATED_DEPTH]";
  }
  if (typeof node === "string") {
    return sanitizeDiagnosticText(node, maxStringLength);
  }
  if (Array.isArray(node)) {
    return node
      .slice(0, maxArrayLength)
      .map((item) => boundAndSanitizeNode(item, maxStringLength, maxArrayLength, depth + 1));
  }
  if (node !== null && typeof node === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(node)) {
      if (k === "url" && typeof v === "string") {
        out[k] = redactUrlCredentials(v);
      } else {
        out[k] = boundAndSanitizeNode(v, maxStringLength, maxArrayLength, depth + 1);
      }
    }
    return out;
  }
  return node;
}
