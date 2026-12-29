import { expect, test } from "@playwright/test";
import fs from "node:fs/promises";
import path from "node:path";
import { AUTH_DIR } from "../../../config/constants.js";
import { HarLog, sanitizeHarObject } from "../../../network/har/har-sanitizer.js";

test.describe("HAR Recording, Sanitization & Replay @advanced @har @controlled", () => {
  test("HAR-001 & HAR-002: records local HTML fixture to HAR, sanitizes, replays, and aborts missing URLs", async ({
    browser,
  }, testInfo) => {
    const harDir = path.join(AUTH_DIR, `har-${testInfo.workerIndex}`);
    const harPath = path.join(harDir, "controlled.har");
    await fs.mkdir(harDir, { recursive: true });

    const localPageUrl = "http://127.0.0.1:49999/sandbox.html";

    // Record using a controlled local route so zero live credentials/cookies are captured
    const recordCtx = await browser.newContext({ recordHar: { path: harPath } });
    try {
      const page = await recordCtx.newPage();
      await page.route(localPageUrl, async (route) => {
        await route.fulfill({
          status: 200,
          contentType: "text/html",
          body: "<html><body><h1>HAR Sandbox Fixture</h1><p>Balance: $100.00</p></body></html>",
        });
      });
      await page.goto(localPageUrl);
      await expect(page.getByRole("heading", { name: "HAR Sandbox Fixture" })).toBeVisible();
    } finally {
      await recordCtx.close();
    }

    const rawHar = JSON.parse(await fs.readFile(harPath, "utf8")) as HarLog;
    expect(rawHar.log.entries.length).toBeGreaterThan(0);
    const sanitized = sanitizeHarObject(rawHar);
    await fs.writeFile(harPath, JSON.stringify(sanitized, null, 2), "utf8");

    const replayCtx = await browser.newContext();
    try {
      const replayPage = await replayCtx.newPage();
      await replayPage.routeFromHAR(harPath, { notFound: "abort" });
      await replayPage.goto(localPageUrl);
      await expect(replayPage.getByText("Balance: $100.00")).toBeVisible();

      // HAR-002: missing URL must abort rather than hit network
      await expect(replayPage.goto("http://127.0.0.1:49999/missing.html")).rejects.toThrow();
    } finally {
      await replayCtx.close();
      await fs.rm(harDir, { recursive: true, force: true });
    }
  });
});
