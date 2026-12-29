import path from "node:path";

export const AUTH_DIR = path.resolve(process.cwd(), "playwright/.auth");
export const CUSTOMER_STORAGE_STATE_PATH = path.join(AUTH_DIR, "customer.json");

export const PARABANK_ROUTES = {
  HOME: "index.htm",
  REGISTER: "register.htm",
  OVERVIEW: "overview.htm",
  OPEN_ACCOUNT: "openaccount.htm",
  TRANSFER: "transfer.htm",
  BILL_PAY: "billpay.htm",
  FIND_TRANSACTIONS: "findtrans.htm",
  UPDATE_PROFILE: "updateprofile.htm",
  REQUEST_LOAN: "requestloan.htm",
  LOGOUT: "logout.htm",
} as const;

export const ACCOUNT_TYPES = {
  CHECKING: 0,
  SAVINGS: 1,
} as const;
