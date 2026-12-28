# ParaBank Browser Network Inventory (Observed Discovery)

> **Discovery Date:** 2026-12-26  
> **Key Finding:** ParaBank's browser UI does **not** call `/parabank/services/bank/...` directly. Instead, AngularJS/jQuery pages make XHR requests to `/parabank/services_proxy/bank/...` alongside server-rendered HTML document navigations.

---

## Observed Browser Endpoints

| Page / Action | Resource Type | Method | Actual URL Pattern | Content-Type |
| :--- | :--- | :---: | :--- | :--- |
| Registration (`register.htm`) | `document` | `GET` / `POST` | `/parabank/register.htm` | `text/html;charset=ISO-8859-1` |
| Accounts Overview (`overview.htm`) | `document` | `GET` | `/parabank/overview.htm` | `text/html;charset=ISO-8859-1` |
| Accounts Overview Data | `xhr` | `GET` | `/parabank/services_proxy/bank/customers/{id}/accounts` | `application/json` |
| Account Details (`activity.htm?id=...`) | `document` | `GET` | `/parabank/activity.htm?id={accountId}` | `text/html;charset=ISO-8859-1` |
| Account Details Data | `xhr` | `GET` | `/parabank/services_proxy/bank/accounts/{accountId}` | `application/json` |
| Account Transactions | `xhr` | `GET` | `/parabank/services_proxy/bank/accounts/{accountId}/transactions` | `application/json` |
| Find Transactions (`findtrans.htm`) | `document` | `GET` | `/parabank/findtrans.htm` | `text/html;charset=ISO-8859-1` |
| Transfer Funds Submit | `xhr` | `POST` | `/parabank/services_proxy/bank/transfer?fromAccountId=...&toAccountId=...&amount=...` | `application/json` |
