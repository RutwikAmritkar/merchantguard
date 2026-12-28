const SENSITIVE_KEYS = new Set([
  "password",
  "passwordhash",
  "token",
  "secret",
  "cookie",
  "set-cookie",
  "authorization",
]);

export function redactUrlCredentials(rawUrl: string): string {
  // Redact ParaBank REST login/{username}/{password} path segments
  let sanitized = rawUrl.replace(/(login\/)([^/?#]+)(\/)([^/?#]+)/i, "$1[MASKED]$3[MASKED]");
  // Redact password=... query parameter
  sanitized = sanitized.replace(/([?&]password=)([^&#]+)/gi, "$1[MASKED]");
  return sanitized;
}

export function maskSensitiveData(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(maskSensitiveData);
  if (value !== null && typeof value === "object") {
    const masked: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value)) {
      masked[key] = SENSITIVE_KEYS.has(key.toLowerCase()) ? "[MASKED]" : maskSensitiveData(val);
    }
    return masked;
  }
  return value;
}

export interface DiagnosticEvent {
  readonly executionId: string;
  readonly testId: string;
  readonly workerIndex: number;
  readonly operation: string;
  readonly method?: string;
  readonly endpoint?: string;
  readonly status?: number;
  readonly durationMs?: number;
  readonly resourceId?: string;
  readonly errorCategory?: string;
}

export function formatDiagnosticLog(event: DiagnosticEvent): string {
  return JSON.stringify({
    timestamp: new Date().toISOString(),
    ...(maskSensitiveData({
      ...event,
      ...(event.endpoint ? { endpoint: redactUrlCredentials(event.endpoint) } : {}),
    }) as Record<string, unknown>),
  });
}
