import { ACCOUNT_TYPES } from "../../config/constants.js";
import { ParaBankApiClients } from "../../fixtures/api.fixture.js";
import { ResourceRegistry } from "../../lifecycle/resource-registry.js";
import { SyntheticCustomer } from "../factories/index.js";
import { dollarsToCents } from "../../utils/financial.js";

export interface ProvisionedAccountPair {
  readonly customerId: number;
  readonly sourceAccountId: number;
  readonly destAccountId: number;
  readonly sourceInitialCents: number;
  readonly destInitialCents: number;
}

export async function provisionOwnedAccountPairViaApi(
  api: ParaBankApiClients,
  customer: SyntheticCustomer,
  registry: ResourceRegistry,
): Promise<ProvisionedAccountPair> {
  const loginRes = await api.auth.login(customer.username, customer.password);
  if (loginRes.status !== 200) {
    throw new Error(`API login failed for provisioned customer (HTTP ${loginRes.status})`);
  }
  const customerId = loginRes.body.id;

  const accountsRes = await api.customers.getAccounts(customerId);
  const initialAccount = accountsRes.body[0];
  if (!initialAccount) {
    throw new Error(`No initial account found for customer ${customerId}`);
  }

  const createRes = await api.accounts.createAccount(
    customerId,
    ACCOUNT_TYPES.SAVINGS,
    initialAccount.id,
  );
  if (createRes.status !== 200) {
    throw new Error(`Failed to provision savings account via API (HTTP ${createRes.status})`);
  }
  const destAccountId = createRes.body.id;
  registry.register({
    type: "account",
    id: String(destAccountId),
    cleanupEligible: false,
    cleanupOrder: 2,
  });

  const srcAfter = await api.accounts.getAccount(initialAccount.id);
  const dstAfter = await api.accounts.getAccount(destAccountId);

  return {
    customerId,
    sourceAccountId: initialAccount.id,
    destAccountId,
    sourceInitialCents: dollarsToCents(srcAfter.body.balance),
    destInitialCents: dollarsToCents(dstAfter.body.balance),
  };
}
