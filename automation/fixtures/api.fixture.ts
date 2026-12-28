import { APIRequestContext } from "@playwright/test";
import {
  AccountApiClient,
  AuthenticationApiClient,
  BillPaymentApiClient,
  CustomerApiClient,
  LoanApiClient,
  TransactionApiClient,
  TransferApiClient,
} from "../api/clients/parabank.clients.js";

export interface ParaBankApiClients {
  readonly auth: AuthenticationApiClient;
  readonly customers: CustomerApiClient;
  readonly accounts: AccountApiClient;
  readonly transactions: TransactionApiClient;
  readonly transfers: TransferApiClient;
  readonly billPay: BillPaymentApiClient;
  readonly loans: LoanApiClient;
}

export function createApiClients(request: APIRequestContext): ParaBankApiClients {
  return {
    auth: new AuthenticationApiClient(request),
    customers: new CustomerApiClient(request),
    accounts: new AccountApiClient(request),
    transactions: new TransactionApiClient(request),
    transfers: new TransferApiClient(request),
    billPay: new BillPaymentApiClient(request),
    loans: new LoanApiClient(request),
  };
}
