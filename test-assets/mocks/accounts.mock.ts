import { ParaBankAccount } from "../../automation/api/schemas/index.js";

export const MOCK_ACCOUNTS_SUCCESS: ParaBankAccount[] = [
  {
    id: 90001,
    customerId: 99999,
    type: "CHECKING",
    balance: 1250.75,
  },
  {
    id: 90002,
    customerId: 99999,
    type: "SAVINGS",
    balance: 3400.0,
  },
];

export const MOCK_ACCOUNTS_EMPTY: ParaBankAccount[] = [];

export const MOCK_MALFORMED_JSON = "{ invalid-json-payload ";
