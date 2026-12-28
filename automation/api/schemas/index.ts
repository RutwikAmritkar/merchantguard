import { z } from "zod";

export const ParaBankAddressSchema = z.object({
  street: z.string(),
  city: z.string(),
  state: z.string(),
  zipCode: z.string(),
});

export const ParaBankCustomerSchema = z.object({
  id: z.number().int(),
  firstName: z.string(),
  lastName: z.string(),
  address: ParaBankAddressSchema,
  phoneNumber: z.string(),
  ssn: z.string(),
});
export type ParaBankCustomer = z.infer<typeof ParaBankCustomerSchema>;

export const ParaBankAccountSchema = z.object({
  id: z.number().int(),
  customerId: z.number().int(),
  type: z.enum(["CHECKING", "SAVINGS", "LOAN"]),
  balance: z.number(),
});
export type ParaBankAccount = z.infer<typeof ParaBankAccountSchema>;

export const ParaBankAccountsListSchema = z.array(ParaBankAccountSchema);

export const ParaBankTransactionSchema = z.object({
  id: z.number().int(),
  accountId: z.number().int(),
  type: z.enum(["Credit", "Debit"]),
  date: z.union([z.number(), z.string()]),
  amount: z.number(),
  description: z.string(),
});
export type ParaBankTransaction = z.infer<typeof ParaBankTransactionSchema>;

export const ParaBankTransactionsListSchema = z.array(ParaBankTransactionSchema);

export const ParaBankBillPayResultSchema = z.object({
  payeeName: z.string(),
  amount: z.number(),
  accountId: z.number().int(),
});
export type ParaBankBillPayResult = z.infer<typeof ParaBankBillPayResultSchema>;

export const ParaBankLoanResponseSchema = z.object({
  responseDate: z.union([z.number(), z.string()]),
  loanProviderName: z.string(),
  approved: z.boolean(),
  message: z.string().nullable().optional(),
  accountId: z.number().int().optional(),
});
export type ParaBankLoanResponse = z.infer<typeof ParaBankLoanResponseSchema>;

export function assertValidSchema<T>(schema: z.ZodSchema<T>, payload: unknown, context: string): T {
  const parsed = schema.safeParse(payload);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ");
    throw new Error(`ParaBank contract validation failed for ${context}: ${issues}`);
  }
  return parsed.data;
}
