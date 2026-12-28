# ParaBank REST API Contracts (Observed Discovery)

> **Service Base URL:** `https://parabank.parasoft.com/parabank/services/bank/`  
> **WADL Source:** `GET https://parabank.parasoft.com/parabank/services/bank?_wadl`  
> **Content Negotiation:** Supports `Accept: application/json` (default without `Accept` header is `application/xml`). Error responses frequently return `text/plain;charset=UTF-8` rather than JSON.  
> **Auth Model (Public Demo):** ParaBank's REST endpoints do not use JWT or OAuth bearer tokens; customer-scoped endpoints accept `customerId` / `accountId` directly. Automation tests must only access resources owned by the test's own synthetic customer.

---

## Verified Endpoints

| Operation | Method & Path | Parameters / Body | Observed Success | Observed Error |
| :--- | :--- | :--- | :--- | :--- |
| Customer Login | `GET login/{username}/{password}` | Path: `username`, `password` | `200` JSON Customer (`id`, `firstName`, `lastName`, `address`, `phoneNumber`, `ssn`) | `400` `text/plain` (`Invalid username and/or password`) |
| Get Customer | `GET customers/{customerId}` | Path: `customerId` (int) | `200` JSON Customer | `400` / `404` `text/plain` |
| List Customer Accounts | `GET customers/{customerId}/accounts` | Path: `customerId` (int) | `200` JSON `Account[]` (`id`, `customerId`, `type`, `balance`) | `400` `text/plain` |
| Create Account | `POST createAccount` | Query: `customerId`, `newAccountType` (`0`=CHECKING, `1`=SAVINGS), `fromAccountId` | `200` JSON `Account` | `400` `text/plain` |
| Get Account | `GET accounts/{accountId}` | Path: `accountId` (int) | `200` JSON `Account` | `400` `text/plain` |
| Account Transactions | `GET accounts/{accountId}/transactions` | Path: `accountId` (int) | `200` JSON `Transaction[]` (`id`, `accountId`, `type`, `date`, `amount`, `description`) | `400` `text/plain` |
| Transfer Funds | `POST transfer` | Query: `fromAccountId`, `toAccountId`, `amount` | `200` `text/plain` or JSON string | `400` `text/plain` |
| Bill Pay | `POST billpay` | Query: `accountId`, `amount`; JSON Body: `Payee` | `200` JSON `BillPayResult` | `400` `text/plain` |
| Request Loan | `POST requestLoan` | Query: `customerId`, `amount`, `downPayment`, `fromAccountId` | `200` JSON `LoanResponse` (`approved`, `accountId`, `message`) | `400` `text/plain` |
| Update Profile | `POST customers/update/{customerId}` | Path: `customerId`; Query: customer fields | `200` | `400` `text/plain` |

---

## Known Demo Limitations
- No `DELETE` endpoints exist for customers or accounts (`cleanDB` / `initializeDB` are global admin endpoints and MUST NOT be called on the public demo).
- Amounts are returned as JSON numbers in USD dollars (e.g. `100.00`). Test-side financial utilities convert to integer minor units (cents) before performing arithmetic.
