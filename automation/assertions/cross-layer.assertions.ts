import { expect } from "@playwright/test";
import {
  expectedBillPayBalanceCents,
  expectedCreditBalanceCents,
  expectedDebitBalanceCents,
} from "../utils/financial.js";

export interface ThreeWayTransferInput {
  readonly sourceAccountId: string | number;
  readonly destAccountId: string | number;
  readonly sourceBeforeCents: number;
  readonly destBeforeCents: number;
  readonly transferAmountCents: number;
  readonly uiSourceAfterCents: number;
  readonly uiDestAfterCents: number;
  readonly apiSourceAfterCents: number;
  readonly apiDestAfterCents: number;
}

export function expectThreeWayTransferReconciliation(input: ThreeWayTransferInput): void {
  const expectedSource = expectedDebitBalanceCents(
    input.sourceBeforeCents,
    input.transferAmountCents,
  );
  const expectedDest = expectedCreditBalanceCents(input.destBeforeCents, input.transferAmountCents);
  const expectedCombined = input.sourceBeforeCents + input.destBeforeCents;

  expect(
    input.apiSourceAfterCents,
    `API source balance (${input.sourceAccountId}) mismatch: expected=${expectedSource}, actual=${input.apiSourceAfterCents}`,
  ).toBe(expectedSource);
  expect(
    input.uiSourceAfterCents,
    `UI source balance (${input.sourceAccountId}) mismatch: expected=${expectedSource}, actual=${input.uiSourceAfterCents}`,
  ).toBe(expectedSource);

  expect(
    input.apiDestAfterCents,
    `API destination balance (${input.destAccountId}) mismatch: expected=${expectedDest}, actual=${input.apiDestAfterCents}`,
  ).toBe(expectedDest);
  expect(
    input.uiDestAfterCents,
    `UI destination balance (${input.destAccountId}) mismatch: expected=${expectedDest}, actual=${input.uiDestAfterCents}`,
  ).toBe(expectedDest);

  expect(
    input.apiSourceAfterCents + input.apiDestAfterCents,
    "API combined balance conservation",
  ).toBe(expectedCombined);
  expect(
    input.uiSourceAfterCents + input.uiDestAfterCents,
    "UI combined balance conservation",
  ).toBe(expectedCombined);
}

export function expectThreeWayBillPayReconciliation(input: {
  readonly accountId: string | number;
  readonly beforeCents: number;
  readonly paymentAmountCents: number;
  readonly uiAfterCents: number;
  readonly apiAfterCents: number;
}): void {
  const expectedRemaining = expectedBillPayBalanceCents(
    input.beforeCents,
    input.paymentAmountCents,
  );

  expect(input.apiAfterCents, `API bill pay balance (${input.accountId}) mismatch`).toBe(
    expectedRemaining,
  );
  expect(input.uiAfterCents, `UI bill pay balance (${input.accountId}) mismatch`).toBe(
    expectedRemaining,
  );
}
