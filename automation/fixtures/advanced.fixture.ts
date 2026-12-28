import { Page } from "@playwright/test";
import {
  AccessibilityScanResult,
  DEFAULT_WCAG_TAGS,
  scanPageAccessibility,
} from "../accessibility/scanner.js";
import { ScopedRouteManager } from "../network/interception/route-registry.js";
import { NetworkMonitor } from "../network/monitoring/network-monitor.js";
import { test as baseTest, expect } from "./test.fixture.js";

export interface AdvancedFixtures {
  networkMonitor: NetworkMonitor;
  routeManager: ScopedRouteManager;
  scanA11y: (targetPage?: Page, tags?: readonly string[]) => Promise<AccessibilityScanResult>;
}

export const test = baseTest.extend<AdvancedFixtures>({
  networkMonitor: async ({ page }, use) => {
    const monitor = new NetworkMonitor(page);
    try {
      await use(monitor);
    } finally {
      monitor.dispose();
    }
  },

  routeManager: async ({ page }, use) => {
    const manager = new ScopedRouteManager(page);
    try {
      await use(manager);
    } finally {
      await manager.unrouteAll();
    }
  },

  scanA11y: async ({ page }, use, testInfo) => {
    await use(async (targetPage = page, tags = DEFAULT_WCAG_TAGS) => {
      const report = await scanPageAccessibility(targetPage, tags);
      await testInfo.attach("accessibility-scan.json", {
        body: JSON.stringify(report, null, 2),
        contentType: "application/json",
      });
      return report;
    });
  },
});

export { expect };
