import { redactUrlCredentials } from "../../utils/logger.js";

const SENSITIVE_HEADER_NAMES = new Set([
  "cookie",
  "set-cookie",
  "authorization",
  "x-csrf-token",
  "proxy-authorization",
]);

export interface HarHeader {
  name: string;
  value: string;
}

export interface HarEntry {
  request: {
    method: string;
    url: string;
    headers?: HarHeader[];
    cookies?: unknown[];
  };
  response: {
    status: number;
    headers?: HarHeader[];
    cookies?: unknown[];
  };
}

export interface HarLog {
  log: {
    entries: HarEntry[];
  };
}

export function sanitizeHarObject(har: HarLog): HarLog {
  const sanitizedEntries = har.log.entries.map((entry) => ({
    ...entry,
    request: {
      ...entry.request,
      url: redactUrlCredentials(entry.request.url),
      cookies: [],
      headers: (entry.request.headers ?? []).map((h) =>
        SENSITIVE_HEADER_NAMES.has(h.name.toLowerCase()) ? { ...h, value: "[REDACTED]" } : h,
      ),
    },
    response: {
      ...entry.response,
      cookies: [],
      headers: (entry.response.headers ?? []).map((h) =>
        SENSITIVE_HEADER_NAMES.has(h.name.toLowerCase()) ? { ...h, value: "[REDACTED]" } : h,
      ),
    },
  }));

  return {
    ...har,
    log: {
      ...har.log,
      entries: sanitizedEntries,
    },
  };
}
