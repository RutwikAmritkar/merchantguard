/**
 * ParaBank Financial Assertion Utilities
 * Converts USD dollar amounts to integer cents before performing arithmetic
 * to avoid IEEE-754 floating-point precision drift.
 */

export function dollarsToCents(input: string | number): number {
  if (typeof input === "number") {
    if (!Number.isFinite(input)) {
      throw new Error(`Invalid numeric dollar amount: ${input}`);
    }
    return Math.round(input * 100);
  }

  const cleaned = input.replace(/[$,\s]/g, "");
  const match = /^(-?)(\d+)(?:\.(\d{1,2}))?$/.exec(cleaned);
  if (!match) {
    throw new Error(`Unable to parse USD dollar string: '${input}'`);
  }
  const sign = match[1] === "-" ? -1 : 1;
  const dollars = Number(match[2]);
  const cents = Number((match[3] ?? "").padEnd(2, "0"));
  return sign * (dollars * 100 + cents);
}

export function centsToDollars(cents: number): string {
  if (!Number.isSafeInteger(cents)) {
    throw new Error(`Expected integer cents, got: ${cents}`);
  }
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(cents);
  const major = Math.floor(abs / 100);
  const minor = String(abs % 100).padStart(2, "0");
  return `${sign}$${major.toLocaleString("en-US")}.${minor}`;
}

export function expectedDebitBalanceCents(
  initialBalanceCents: number,
  debitAmountCents: number,
): number {
  if (debitAmountCents <= 0) {
    throw new Error(`Debit amount must be positive, got: ${debitAmountCents}`);
  }
  return initialBalanceCents - debitAmountCents;
}

export function expectedCreditBalanceCents(
  initialBalanceCents: number,
  creditAmountCents: number,
): number {
  if (creditAmountCents <= 0) {
    throw new Error(`Credit amount must be positive, got: ${creditAmountCents}`);
  }
  return initialBalanceCents + creditAmountCents;
}

export function expectedBillPayBalanceCents(
  initialBalanceCents: number,
  paymentAmountCents: number,
): number {
  return expectedDebitBalanceCents(initialBalanceCents, paymentAmountCents);
}

export function formatParaBankDate(date: Date = new Date()): string {
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  const yyyy = date.getFullYear();
  return `${mm}-${dd}-${yyyy}`;
}
