import { expect } from "@playwright/test";
import { ApiCallResult } from "../api/clients/base.client.js";
import { expectedCreditBalanceCents, expectedDebitBalanceCents } from "../utils/financial.js";

export function expectParaBankApiError(
  result: ApiCallResult<unknown>,
  expectedStatus: number,
  expectedTextSubstring: string,
): void {
  expect(result.status, `Expected HTTP ${expectedStatus}`).toBe(expectedStatus);
  expect(result.rawText).toContain(expectedTextSubstring);
}

export function expectTransferBalances(input: {
  sourceBeforeCents: number;
  destBeforeCents: number;
  transferAmountCents: number;
  sourceAfterCents: number;
  destAfterCents: number;
}): void {
  const expectedSource = expectedDebitBalanceCents(
    input.sourceBeforeCents,
    input.transferAmountCents,
  );
  const expectedDest = expectedCreditBalanceCents(input.destBeforeCents, input.transferAmountCents);
  expect(input.sourceAfterCents, "Source account balance after transfer").toBe(expectedSource);
  expect(input.destAfterCents, "Destination account balance after transfer").toBe(expectedDest);
  expect(
    input.sourceAfterCents + input.destAfterCents,
    "Combined balance conservation across owned accounts",
  ).toBe(input.sourceBeforeCents + input.destBeforeCents);
}
