import { ConsoleMessage, Page, Request, Response } from "@playwright/test";
import { redactUrlCredentials } from "../../utils/logger.js";

export interface NetworkEventRecord {
  readonly method: string;
  readonly sanitizedUrl: string;
  readonly resourceType: string;
  readonly status?: number;
  readonly failureReason?: string;
}

export class NetworkMonitor {
  private readonly responses: NetworkEventRecord[] = [];
  private readonly failedRequests: NetworkEventRecord[] = [];
  private readonly consoleErrors: string[] = [];

  private readonly onResponse = (res: Response): void => {
    const req = res.request();
    this.responses.push({
      method: req.method(),
      sanitizedUrl: redactUrlCredentials(req.url()),
      resourceType: req.resourceType(),
      status: res.status(),
    });
  };

  private readonly onRequestFailed = (req: Request): void => {
    this.failedRequests.push({
      method: req.method(),
      sanitizedUrl: redactUrlCredentials(req.url()),
      resourceType: req.resourceType(),
      failureReason: req.failure()?.errorText ?? "unknown",
    });
  };

  private readonly onConsole = (msg: ConsoleMessage): void => {
    if (msg.type() === "error") {
      this.consoleErrors.push(msg.text());
    }
  };

  constructor(private readonly page: Page) {
    this.page.on("response", this.onResponse);
    this.page.on("requestfailed", this.onRequestFailed);
    this.page.on("console", this.onConsole);
  }

  getResponses(urlSubstring?: string): readonly NetworkEventRecord[] {
    if (!urlSubstring) return [...this.responses];
    return this.responses.filter((r) => r.sanitizedUrl.includes(urlSubstring));
  }

  getFailedRequests(): readonly NetworkEventRecord[] {
    return [...this.failedRequests];
  }

  getConsoleErrors(): readonly string[] {
    return [...this.consoleErrors];
  }

  dispose(): void {
    this.page.off("response", this.onResponse);
    this.page.off("requestfailed", this.onRequestFailed);
    this.page.off("console", this.onConsole);
  }
}
