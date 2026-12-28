import AxeBuilder from "@axe-core/playwright";
import { Page } from "@playwright/test";

export interface AccessibilityViolationSummary {
  readonly id: string;
  readonly impact: string;
  readonly description: string;
  readonly helpUrl: string;
  readonly tags: readonly string[];
  readonly nodeCount: number;
  readonly targets: readonly string[];
}

export interface AccessibilityScanResult {
  readonly url: string;
  readonly ruleTags: readonly string[];
  readonly totalViolations: number;
  readonly countsByImpact: Record<string, number>;
  readonly violations: readonly AccessibilityViolationSummary[];
}

export const DEFAULT_WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] as const;

export async function scanPageAccessibility(
  page: Page,
  tags: readonly string[] = DEFAULT_WCAG_TAGS,
): Promise<AccessibilityScanResult> {
  const results = await new AxeBuilder({ page }).withTags([...tags]).analyze();

  const countsByImpact: Record<string, number> = {};
  const violations: AccessibilityViolationSummary[] = results.violations.map((v) => {
    const impact = v.impact ?? "unknown";
    countsByImpact[impact] = (countsByImpact[impact] ?? 0) + 1;
    return {
      id: v.id,
      impact,
      description: v.description,
      helpUrl: v.helpUrl,
      tags: v.tags,
      nodeCount: v.nodes.length,
      targets: v.nodes.slice(0, 5).map((n) => n.target.join(" ")),
    };
  });

  return {
    url: page.url(),
    ruleTags: tags,
    totalViolations: violations.length,
    countsByImpact,
    violations,
  };
}
