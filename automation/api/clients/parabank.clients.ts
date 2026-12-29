import { PayeePayload } from "../../test-data/factories/index.js";
import {
  ParaBankAccount,
  ParaBankAccountSchema,
  ParaBankAccountsListSchema,
  ParaBankBillPayResult,
  ParaBankBillPayResultSchema,
  ParaBankCustomer,
  ParaBankCustomerSchema,
  ParaBankLoanResponse,
  ParaBankLoanResponseSchema,
  ParaBankTransaction,
  ParaBankTransactionSchema,
  ParaBankTransactionsListSchema,
  assertValidSchema,
} from "../schemas/index.js";
import { ApiCallResult, BaseApiClient } from "./base.client.js";

export interface CustomerUpdateParams {
  readonly firstName: string;
  readonly lastName: string;
  readonly street: string;
  readonly city: string;
  readonly state: string;
  readonly zipCode: string;
  readonly phoneNumber: string;
  readonly ssn: string;
  readonly username: string;
  readonly password: string;
}

export class AuthenticationApiClient extends BaseApiClient {
  async login(username: string, password: string): Promise<ApiCallResult<ParaBankCustomer>> {
    const res = await this.get<ParaBankCustomer>(
      `login/${encodeURIComponent(username)}/${encodeURIComponent(password)}`,
    );
    if (res.status === 200) {
      assertValidSchema(ParaBankCustomerSchema, res.body, "GET login/{username}/{password}");
    }
    return res;
  }
}

export class CustomerApiClient extends BaseApiClient {
  async getCustomer(customerId: number): Promise<ApiCallResult<ParaBankCustomer>> {
    const res = await this.get<ParaBankCustomer>(`customers/${customerId}`);
    if (res.status === 200) {
      assertValidSchema(ParaBankCustomerSchema, res.body, "GET customers/{customerId}");
    }
    return res;
  }

  async getAccounts(customerId: number): Promise<ApiCallResult<ParaBankAccount[]>> {
    const res = await this.get<ParaBankAccount[]>(`customers/${customerId}/accounts`);
    if (res.status === 200) {
      assertValidSchema(
        ParaBankAccountsListSchema,
        res.body,
        "GET customers/{customerId}/accounts",
      );
    }
    return res;
  }

  async updateProfile(
    customerId: number,
    input: CustomerUpdateParams,
  ): Promise<ApiCallResult<string>> {
    return this.post<string>(`customers/update/${customerId}`, {
      params: { ...input },
      expectPlainText: true,
    });
  }
}

export class AccountApiClient extends BaseApiClient {
  async getAccount(accountId: number): Promise<ApiCallResult<ParaBankAccount>> {
    const res = await this.get<ParaBankAccount>(`accounts/${accountId}`);
    if (res.status === 200) {
      assertValidSchema(ParaBankAccountSchema, res.body, "GET accounts/{accountId}");
    }
    return res;
  }

  async createAccount(
    customerId: number,
    newAccountType: 0 | 1,
    fromAccountId: number,
  ): Promise<ApiCallResult<ParaBankAccount>> {
    const res = await this.post<ParaBankAccount>("createAccount", {
      params: { customerId, newAccountType, fromAccountId },
    });
    if (res.status === 200) {
      assertValidSchema(ParaBankAccountSchema, res.body, "POST createAccount");
    }
    return res;
  }
}

export class TransactionApiClient extends BaseApiClient {
  async getById(transactionId: number): Promise<ApiCallResult<ParaBankTransaction>> {
    const res = await this.get<ParaBankTransaction>(`transactions/${transactionId}`);
    if (res.status === 200) {
      assertValidSchema(ParaBankTransactionSchema, res.body, "GET transactions/{transactionId}");
    }
    return res;
  }

  async getAccountTransactions(accountId: number): Promise<ApiCallResult<ParaBankTransaction[]>> {
    const res = await this.get<ParaBankTransaction[]>(`accounts/${accountId}/transactions`);
    if (res.status === 200) {
      assertValidSchema(
        ParaBankTransactionsListSchema,
        res.body,
        "GET accounts/{accountId}/transactions",
      );
    }
    return res;
  }

  async findByAmount(
    accountId: number,
    amount: string | number,
  ): Promise<ApiCallResult<ParaBankTransaction[]>> {
    const res = await this.get<ParaBankTransaction[]>(
      `accounts/${accountId}/transactions/amount/${encodeURIComponent(String(amount))}`,
    );
    if (res.status === 200) {
      assertValidSchema(
        ParaBankTransactionsListSchema,
        res.body,
        "GET accounts/{accountId}/transactions/amount/{amount}",
      );
    }
    return res;
  }

  async findByDate(
    accountId: number,
    onDate: string,
  ): Promise<ApiCallResult<ParaBankTransaction[]>> {
    const res = await this.get<ParaBankTransaction[]>(
      `accounts/${accountId}/transactions/onDate/${encodeURIComponent(onDate)}`,
    );
    if (res.status === 200) {
      assertValidSchema(
        ParaBankTransactionsListSchema,
        res.body,
        "GET accounts/{accountId}/transactions/onDate/{onDate}",
      );
    }
    return res;
  }

  async findByDateRange(
    accountId: number,
    fromDate: string,
    toDate: string,
  ): Promise<ApiCallResult<ParaBankTransaction[]>> {
    const res = await this.get<ParaBankTransaction[]>(
      `accounts/${accountId}/transactions/fromDate/${encodeURIComponent(fromDate)}/toDate/${encodeURIComponent(toDate)}`,
    );
    if (res.status === 200) {
      assertValidSchema(
        ParaBankTransactionsListSchema,
        res.body,
        "GET accounts/{accountId}/transactions/fromDate/{fromDate}/toDate/{toDate}",
      );
    }
    return res;
  }
}

export class TransferApiClient extends BaseApiClient {
  async transfer(
    fromAccountId: number,
    toAccountId: number,
    amount: string | number,
  ): Promise<ApiCallResult<string>> {
    return this.post<string>("transfer", {
      params: { fromAccountId, toAccountId, amount: String(amount) },
      expectPlainText: true,
    });
  }
}

export class BillPaymentApiClient extends BaseApiClient {
  async payBill(
    accountId: number,
    amount: string | number,
    payee: PayeePayload,
  ): Promise<ApiCallResult<ParaBankBillPayResult>> {
    const res = await this.post<ParaBankBillPayResult>("billpay", {
      params: { accountId, amount: String(amount) },
      data: payee,
    });
    if (res.status === 200) {
      assertValidSchema(ParaBankBillPayResultSchema, res.body, "POST billpay");
    }
    return res;
  }
}

export class LoanApiClient extends BaseApiClient {
  async requestLoan(
    customerId: number,
    amount: string | number,
    downPayment: string | number,
    fromAccountId: number,
  ): Promise<ApiCallResult<ParaBankLoanResponse>> {
    const res = await this.post<ParaBankLoanResponse>("requestLoan", {
      params: {
        customerId,
        amount: String(amount),
        downPayment: String(downPayment),
        fromAccountId,
      },
    });
    if (res.status === 200) {
      assertValidSchema(ParaBankLoanResponseSchema, res.body, "POST requestLoan");
    }
    return res;
  }
}
