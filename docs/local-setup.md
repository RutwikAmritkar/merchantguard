# MerchantGuard — Local Setup & Developer Guide

## 1. Prerequisites
- **Node.js:** v20+ LTS (verified on `v24.19.0`)
- **npm:** v10+ (verified on `11.17.0`; on Windows PowerShell with restricted execution policy, use `npm.cmd`)
- **PostgreSQL:** PostgreSQL 16+ (verified on local PostgreSQL 18.4)
- **Docker Compose (Optional):** `docker-compose.yml` is provided for containerized PostgreSQL + API + Portal.

---

## 2. Environment Configuration
1. Copy `.env.example` to `.env`:
   ```powershell
   Copy-Item .env.example .env
   ```
2. Ensure `DATABASE_URL` points to your local PostgreSQL database (`merchantguard`).

---

## 3. Database Setup, Migrations & Seed
```powershell
npm.cmd install
npm.cmd run db:migrate
npm.cmd run db:seed
```
To reset mutable test data and re-apply deterministic seed:
```powershell
npm.cmd run db:reset
```

---

## 4. Running Locally
Start both `api-server` (port `4000`) and `merchant-portal` (port `5173`):
```powershell
npm.cmd run dev
```
- **Frontend URL:** `http://127.0.0.1:5173`
- **Backend URL:** `http://localhost:4000`
- **Health Endpoints:** `http://localhost:4000/health/live`, `http://localhost:4000/health/ready`

---

## 5. Synthetic Sandbox Test Accounts
All accounts use the local sandbox password `SandboxPass123!`:

| Email | Role | Tenant | Status |
| :--- | :--- | :--- | :--- |
| `admin@merchantguard.example` | `platform_admin` | Cross-tenant | Active |
| `acme.admin@merchantguard.example` | `merchant_admin` | Acme Payments Sandbox | Active |
| `acme.operator@merchantguard.example` | `merchant_operator` | Acme Payments Sandbox | Active |
| `acme.viewer@merchantguard.example` | `read_only_viewer` | Acme Payments Sandbox | Active |
| `beacon.admin@merchantguard.example` | `merchant_admin` | Beacon Commerce Sandbox | Active |
| `beacon.operator@merchantguard.example` | `merchant_operator` | Beacon Commerce Sandbox | Active |
| `disabled.user@merchantguard.example` | `merchant_operator` | Acme Payments Sandbox | Disabled |

---

## 6. Docker Compose Commands
```bash
docker compose up -d --build --wait
docker compose ps
docker compose logs -f
docker compose down
```
*(Destructive volume removal `docker compose down -v` should only be run when intentionally wiping local container data.)*
