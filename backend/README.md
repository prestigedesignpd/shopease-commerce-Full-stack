# ShopEase Backend API

REST API powering the **ShopEase** storefront, customer accounts, Paystack payments, Cloudinary media optimization, transactional email, and RBAC-protected admin dashboard.

## Stack
Node.js, Express 5, TypeScript, Supabase (PostgreSQL), Cloudinary, Paystack REST API, Nodemailer (SMTP), Zod, Helmet, `express-rate-limit`, `cookie-parser`, `bcryptjs`, `jsonwebtoken`, Multer.

## Quick Start
```bash
npm install
cp .env.example .env
npm run dev
```

Startup prints a live diagnostic summary (**without ever printing secrets or admin emails**): Supabase PostgreSQL ping + record counts, Cloudinary status, Paystack mode (`TEST` / `LIVE`), and live SMTP connection check.

## Environment Variables (`backend/.env`)

| Variable | Required | Description |
|---|---|---|
| `NODE_ENV` | Yes | `development`, `test`, or `production` |
| `PORT` | Yes | HTTP port for local dev (`5000`) |
| `FRONTEND_URL` | Yes | Comma-separated CORS allow-list (e.g. `https://your-frontend.vercel.app`) |
| `SUPABASE_URL` | Yes | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Server-side Supabase `service_role` key (strictly backend-only) |
| `JWT_SECRET` | Yes | 32+ char random secret for customer `se_session` cookie |
| `JWT_EXPIRES_IN` | No | Customer JWT TTL (default `7d`) |
| `ADMIN_JWT_SECRET` | Yes | Separate 32+ char random secret for admin `se_admin_session` cookie |
| `ADMIN_JWT_EXPIRES_IN` | No | Admin JWT TTL (default `12h`) |
| `COOKIE_DOMAIN` | No | Optional cookie domain override |
| `CLOUDINARY_CLOUD_NAME` | Yes | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Yes | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Yes | Cloudinary API secret |
| `PAYSTACK_SECRET_KEY` | Yes | Paystack secret key (`sk_test_...` / `sk_live_...`) |
| `PAYSTACK_PUBLIC_KEY` | Yes | Paystack public key (`pk_test_...` / `pk_live_...`) |
| `PAYSTACK_WEBHOOK_SECRET` | Yes | Secret for raw-body HMAC-SHA512 webhook verification |
| `SMTP_HOST` | Yes | SMTP server (e.g. `smtp.gmail.com`) |
| `SMTP_PORT` | Yes | SMTP port (`465` for SSL, `587` for STARTTLS) |
| `SMTP_USER` | Yes | SMTP username / email address |
| `SMTP_PASSWORD` | Yes | SMTP password or Gmail App Password (no spaces) |
| `EMAIL_FROM` | Yes | Sender header (e.g. `ShopEase <your@gmail.com>`) |
| `SUPPORT_EMAIL` | No | Inbox receiving support ticket alerts |
| `SEED_ADMIN_NAME` | Dev | Initial Super Admin name (auto-synced in `development` only) |
| `SEED_ADMIN_EMAIL` | Dev | Initial Super Admin email |
| `SEED_ADMIN_PASSWORD` | Dev | Initial Super Admin password — **wrap in double quotes if it contains `#`** |

> **Important:** In `production`, weak or `dev-only-` JWT secrets cause startup to abort immediately, and `SEED_ADMIN_*` auto-sync is disabled.

## API Route Map & Protection

| Group | Prefix | Auth / Middleware |
|---|---|---|
| Health | `GET /api/health` | Public — returns DB/Cloudinary/Paystack/Email config flags |
| Customer Auth | `/api/auth/*` | Public + `authLimiter` (`login`, `register`, `forgot-password`, `reset-password`, `verify-email`); `me` & `resend-verification` require `se_session` |
| Admin Auth | `/api/admin/auth/*` | `POST /login` (rate-limited, **no public signup**), `POST /logout`, `GET /me` (`requireAdminAuth`) |
| Storefront & Catalog | `/api/storefront/*`, `/api/products/*`, `/api/categories/*` | Public (returns all active banners, categories & published products) |
| Public Tracking | `GET /api/shipments/track/:ref` | Public (masks PII) |
| Support | `/api/support/*` | Public FAQs, shipping estimator & rate-limited ticket creation (triggers customer + admin emails) |
| Customer Account | `/api/account/*` | `requireCustomerAuth` (`se_session` HTTP-only cookie) |
| Orders | `/api/orders/*` | `requireCustomerAuth` (server-side NGN kobo totals) |
| Payments | `/api/payments/paystack/*` | Initialize requires `requireCustomerAuth`; `POST /webhooks/paystack` uses `express.raw()` + timing-safe HMAC-SHA512 signature check |
| Admin Catalog | `/api/admin/{products,categories,brands,attributes,banners,uploads}` | `requireAdminAuth` + `requireAdminRole(...)` |
| Admin Operations | `/api/admin/{dashboard,sidebar-counts,reports,warehouses,inventory,orders,returns,shipments,customers,reviews,coupons,promotions,support,settings,email}` | `requireAdminAuth` + `requireAdminRole(...)` |
| Admin Users | `/api/admin/users/*` | `requireAdminAuth` + `super_admin` only (create, assign role, change password, activate/deactivate, delete; blocks self-delete/deactivate) |

## Database & Seeding
Run SQL migrations under `supabase/migrations/` (`001`–`007`) and `supabase/seed.sql` in Supabase. Then:
```bash
npx tsx src/scripts/seedAdmin.ts
npx tsx src/scripts/seedCatalog.ts
```

## Render Deployment (Recommended Production Hosting)
A Render Blueprint (`../render.yaml`) is included at the repository root.

1. In [Render](https://render.com), click **New +** → **Web Service** (or **Blueprint** to auto-read `render.yaml`).
2. Connect `prestigedesignpd/shopease-commerce-Full-stack` (`main` branch).
3. Settings:
   - **Root Directory:** `backend`
   - **Runtime:** `Node` (Node 20+)
   - **Region:** `Frankfurt (EU Central)`
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
4. Add every environment variable from `backend/.env.example` (do **not** set `PORT`—Render injects it automatically):
   - `NODE_ENV=production`
   - `FRONTEND_URL=https://your-frontend.vercel.app`
5. In production (`NODE_ENV=production`), auth cookies automatically use `httpOnly: true`, `secure: true`, and `sameSite: 'none'` so cross-origin requests from your Vercel frontend work over HTTPS.
6. Set your Paystack Webhook URL to `https://your-render-service.onrender.com/api/payments/webhooks/paystack`.

## Scripts
- `npm run dev` — Start dev server with `tsx watch`
- `npm run build` — Compile TypeScript to `dist/`
- `npm start` — Run compiled `dist/server.js`
- `npm run typecheck` — Type-check without emitting files
