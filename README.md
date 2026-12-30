# ShopEase

**ShopEase** is a Nigeria-focused cross-border e-commerce platform enabling customers to discover affordable products sourced from China and stocked locally in Nigeria, pay securely in Nigerian Naira (NGN) via Paystack, track fulfilment across consolidated shipments, and receive local delivery. It includes a public storefront, customer account portal, and a role-protected operations/admin dashboard.

## Repository Structure

```text
shopease/
├── frontend/          # React 19 + Vite + TypeScript + Tailwind CSS v4 (Storefront, Account & Admin UI)
├── backend/           # Node.js + Express 5 + TypeScript REST API + Supabase PostgreSQL
│   ├── api/index.ts   # Vercel Serverless entry point
│   ├── supabase/      # SQL migrations (001–007) & seed script
│   └── src/           # Config, middleware, validators, services, controllers, routes, scripts
├── docs/              # Architecture, API, domain & design documentation
├── AGENTS.md          # Project engineering rules
└── .gitignore         # Ignores .env, .env.*, node_modules, dist, logs
```

## Technology Stack

- **Frontend:** React 19, Vite, TypeScript, Tailwind CSS v4, React Router v7, TanStack Query, Zustand, Axios, Recharts, Sonner
- **Backend:** Node.js, Express 5, TypeScript, Zod, Helmet, `express-rate-limit`, `cookie-parser`, `bcryptjs`, `jsonwebtoken`, Multer, Nodemailer
- **Database:** Supabase (PostgreSQL) with deny-by-default RLS and explicit `service_role` grants
- **Media:** Cloudinary (automatic `f_auto,q_auto` compression & responsive `srcSet`)
- **Payments:** Paystack (server-side initialize/verify + timing-safe HMAC-SHA512 webhook verification)
- **Email:** Gmail SMTP (or any SMTP provider) via Nodemailer
- **Hosting:** Vercel (separate Frontend & Backend projects)

## Core Features

### Customer Storefront & Account
- Responsive hero banner slider (auto-slide + swipeable mobile cards) and 3-column promo cards managed live from Admin Banners
- Product catalog, category mega-menu, multi-facet sticky filter sidebar, search suggestions, and product detail views
- Multi-currency display switcher (20 currencies with flags) while keeping authoritative checkout totals in **NGN kobo** on the backend
- Server-verified checkout with Paystack hosted redirect & callback verification (`/payment/processing`)
- Customer authentication with HTTP-only JWT cookies (`se_session`), email verification, and single-use password reset links
- Customer account portal (`/account/*`) with overview, profile & Cloudinary avatar upload, addresses CRUD, orders, invoices/receipts, tracking, wishlist, reviews, and notifications

### Protected Operations / Admin Dashboard (`/admin`)
- Separate HTTP-only admin session (`se_admin_session`) with **no public admin signup**
- Role-Based Access Control (RBAC): `super_admin`, `manager`, `operations`, `support`, `sales`, `content`, `marketing`, `auditor`
- Live Supabase CRUD across Products, Categories, Brands, Banners (Hero + Promo Cards + Cloudinary uploads + safe-zone preview), Orders (+ Gmail SMTP invoice emailing), Warehouses, Inventory adjustments, Shipments, Customers, Reviews, Coupons, Promotions, Admin Users (role assignment, password updates, activation/deactivation), and Store Settings
- Live Dashboard Overview KPIs & analytics (`GET /api/admin/dashboard`), CSV exports, and persisted sidebar collapse state

## Route Protection Overview

| Scope | Frontend Routes | Backend API Prefix | Protection |
|---|---|---|---|
| Public Storefront | `/`, `/products`, `/products/:slug`, `/deals`, `/cart`, `/track-order`, `/about`, `/help-center`, `/faqs`, `/contact-us`, `/shipping-delivery`, `/return-policy`, `/terms`, `/privacy` | `/api/storefront/*`, `/api/products/*`, `/api/categories/*`, `/api/shipments/track/:ref`, `/api/support/*` | Public (rate-limited where sensitive) |
| Customer Auth | `/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email` | `/api/auth/*` | Rate-limited (`authLimiter`) |
| Customer Account | `/account/*`, live checkout submit | `/api/account/*`, `/api/orders/*`, `/api/payments/paystack/initialize` | `<RequireAuth>` verifies `GET /api/auth/me` + HTTP-only `se_session` cookie |
| Admin Login | `/admin/login` | `POST /api/admin/auth/login` | Rate-limited; **no public signup** |
| Admin Portal | `/admin/*` | `/api/admin/*` | `<RequireAdmin>` verifies `GET /api/admin/auth/me` + HTTP-only `se_admin_session` cookie + RBAC `requireAdminRole(...)` |
| Paystack Webhook | N/A | `POST /api/payments/webhooks/paystack` | Mounted with `express.raw()` + timing-safe HMAC-SHA512 signature check + idempotency |

## Local Development Setup

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env   # Fill in Supabase, JWT, Cloudinary, Paystack & SMTP values
npm run dev            # Runs http://localhost:5000/api (auto-restarts via tsx watch)
```
Verify health: `http://localhost:5000/api/health`

Optional database seeding:
```bash
npx tsx src/scripts/seedAdmin.ts     # Seeds initial Super Admin
npx tsx src/scripts/seedCatalog.ts   # Seeds products, variants, Cloudinary images, banners, coupons & FAQs
```

### 2. Frontend
```bash
cd frontend
npm install
cp .env.example .env   # Set VITE_API_URL=http://localhost:5000/api and VITE_DATA_MODE=api
npm run dev            # Runs http://localhost:5173
```

## Security Guidelines
- **Never** commit real `.env` files (root, `frontend/`, and `backend/` `.gitignore` files exclude `.env` and `.env.*`).
- **Never** put Supabase `service_role`, Cloudinary API secret, Paystack secret key (`sk_*`), SMTP password, or JWT secrets in `frontend/.env` or any `VITE_*` variable.
- Wrap `.env` passwords containing `#` in double quotes (e.g., `SEED_ADMIN_PASSWORD="Your#Password"`), because `dotenv` treats unquoted `#` as an inline comment.
- Rotate all API keys, database passwords, and app passwords before launching to production, and switch Paystack from `sk_test_`/`pk_test_` to live keys.

## Deploying to Production (Render Backend + Vercel Frontend)

### Backend on Render (`shopease-api`)
Use the included [render.yaml](./render.yaml) Blueprint or create a **Web Service** on Render:
- **Root Directory:** `backend`
- **Runtime:** `Node` (Node 20+)
- **Region:** `Frankfurt (EU Central)`
- **Build Command:** `npm install && npm run build`
- **Start Command:** `npm start`
- **Health Check Path:** `/api/health`
- **Environment Variables:** Set every key from `backend/.env.example` with `NODE_ENV=production` and `FRONTEND_URL=https://your-frontend.vercel.app` (do not set `PORT`).

### Frontend on Vercel (`shopease-web`)
- **Root Directory:** `frontend`
- **Framework Preset:** Vite
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Environment Variables:**
  - `VITE_API_URL=https://your-render-service.onrender.com/api`
  - `VITE_DATA_MODE=api`
  - `VITE_PAYSTACK_PUBLIC_KEY=pk_live_...` *(public key only)*

See [frontend/README.md](./frontend/README.md) and [backend/README.md](./backend/README.md) for detailed guides.
