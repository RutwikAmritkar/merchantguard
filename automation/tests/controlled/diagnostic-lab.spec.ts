import { expect, test } from "@playwright/test";

test.describe("Controlled Reliability Diagnostic Lab @controlled @diagnostics", () => {
  test("LAB-001: demonstrates retry-recovered transient failure classification", async ({}, testInfo) => {
    await testInfo.attach("mg-diagnostics", {
      contentType: "application/json",
      body: Buffer.from(
        JSON.stringify({
          failedRequests: [
            {
              method: "GET",
              url: "https://parabank.parasoft.com/parabank/services/bank/accounts/12345",
              status: 503,
              failureText: "Simulated transient 503 outage",
            },
          ],
          consoleErrors: ["Simulated console warning during transient retry"],
          apiErrors: [],
        }),
      ),
    });

    expect(
      testInfo.retry,
      "Simulated ECONNRESET transient outage on first attempt; passes on retry",
    ).toBeGreaterThan(0);
  });

  test("LAB-002: demonstrates deterministic financial reconciliation failure classification", async ({}, testInfo) => {
    await testInfo.attach("mg-diagnostics", {
      contentType: "application/json",
      body: Buffer.from(
        JSON.stringify({
          failedRequests: [],
          consoleErrors: [],
          apiErrors: [],
          ambiguousFinancialMutation: false,
          financialContext: {
            operation: "fund-transfer",
            accountIds: ["13344", "13455"],
            amountCents: 2500,
            note: "Controlled financial mismatch demonstration",
          },
        }),
      ),
    });

    expect(2500, "Expected total balance reconciliation in cents").toBe(2400);
  });
});
