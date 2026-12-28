export type TrackedResourceType = "customer" | "account" | "transfer" | "bill_payment";

export interface TrackedResource {
  readonly type: TrackedResourceType;
  readonly id: string;
  readonly ownerTestId: string;
  readonly cleanupEligible: boolean;
  readonly cleanupOrder: number;
  readonly cleanupAction?: () => Promise<void>;
}

export interface CleanupReport {
  readonly attempted: number;
  readonly succeeded: number;
  readonly failures: ReadonlyArray<{
    resourceId: string;
    type: TrackedResourceType;
    error: string;
  }>;
}

export class ResourceRegistry {
  private readonly resources: TrackedResource[] = [];

  constructor(private readonly ownerTestId: string) {}

  register(resource: Omit<TrackedResource, "ownerTestId">): void {
    this.resources.push({
      ...resource,
      ownerTestId: this.ownerTestId,
    });
  }

  getTracked(): readonly TrackedResource[] {
    return [...this.resources];
  }

  async cleanupAll(): Promise<CleanupReport> {
    const eligible = this.resources
      .filter((r) => r.cleanupEligible && r.cleanupAction)
      .sort((a, b) => a.cleanupOrder - b.cleanupOrder);

    let succeeded = 0;
    const failures: Array<{ resourceId: string; type: TrackedResourceType; error: string }> = [];

    for (const item of eligible) {
      try {
        await item.cleanupAction!();
        succeeded++;
      } catch (err) {
        failures.push({
          resourceId: item.id,
          type: item.type,
          error: err instanceof Error ? err.message : String(err),
        });
      }
    }

    return {
      attempted: eligible.length,
      succeeded,
      failures,
    };
  }
}
