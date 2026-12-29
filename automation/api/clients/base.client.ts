import { APIRequestContext, APIResponse } from "@playwright/test";
import { executionConfig } from "../../config/execution-config.js";

export interface ApiCallResult<T> {
  readonly status: number;
  readonly contentType: string;
  readonly durationMs: number;
  readonly rawText: string;
  readonly body: T;
}

export class BaseApiClient {
  constructor(protected readonly request: APIRequestContext) {}

  protected async parseResponse<T>(
    response: APIResponse,
    durationMs: number,
    expectPlainText = false,
  ): Promise<ApiCallResult<T>> {
    const status = response.status();
    const contentType = response.headers()["content-type"] ?? "";
    const rawText = await response.text();

    let body: unknown = rawText;
    if (!expectPlainText && contentType.includes("application/json") && rawText.trim().length > 0) {
      try {
        body = JSON.parse(rawText);
      } catch (err) {
        throw new Error(
          `Malformed JSON response (HTTP ${status}, ${contentType}): ${err instanceof Error ? err.message : String(err)}`,
        );
      }
    }

    return {
      status,
      contentType,
      durationMs,
      rawText,
      body: body as T,
    };
  }

  protected async get<T>(relativePath: string): Promise<ApiCallResult<T>> {
    const start = Date.now();
    const res = await this.request.get(relativePath, {
      headers: { Accept: "application/json" },
      timeout: executionConfig.timeouts.apiMs,
    });
    return this.parseResponse<T>(res, Date.now() - start);
  }

  protected async post<T>(
    relativePath: string,
    options: {
      params?: Record<string, string | number>;
      data?: unknown;
      expectPlainText?: boolean;
    } = {},
  ): Promise<ApiCallResult<T>> {
    const start = Date.now();
    const res = await this.request.post(relativePath, {
      headers: { Accept: "application/json" },
      params: options.params,
      data: options.data,
      timeout: executionConfig.timeouts.apiMs,
    });
    return this.parseResponse<T>(res, Date.now() - start, options.expectPlainText);
  }
}
