# ShopEase Frontend

Customer storefront, customer account portal, and protected operations/admin dashboard for **ShopEase**.

## Stack
React 19, Vite, TypeScript, Tailwind CSS v4, React Router v7, TanStack Query, Zustand, Axios, Recharts, and Sonner.

## Quick Start
```bash
npm install
cp .env.example .env
npm run dev
```

## Environment Variables (`frontend/.env`)
Only **public** browser-safe variables belong here. Every `VITE_*` variable is bundled into the client.

| Variable | Example | Description |
|---|---|---|
| `VITE_API_URL` | `http://localhost:5000/api` | Backend REST API base URL (HTTPS in production) |
| `VITE_DATA_MODE` | `api` | `api` for live backend, `mock` for local preview datasets |
| `VITE_PAYSTACK_PUBLIC_KEY` | `pk_test_...` | Paystack **public** key only (`src/config/env.ts` throws if an `sk_*` secret is provided) |

> **Never** place Supabase `service_role`, Cloudinary secrets, Paystack secret keys (`sk_*`), SMTP passwords, or JWT secrets in this directory.

## Protected Routes & Guards
- **`<RequireAuth>`** (`src/components/auth/RouteGuards.tsx`) protects `/account/*`. In `api` mode, it verifies the HTTP-only `se_session` cookie via `GET /api/auth/me` before rendering.
- **`<RequireAdmin>`** protects `/admin/*`. In `api` mode, it verifies the HTTP-only `se_admin_session` cookie via `GET /api/admin/auth/me` and enforces the server-authoritative admin role.
- There is **no public admin signup** route. Sign in at `/admin/login`.
- Scoped `401` handling in `src/services/api/client.ts` & `src/main.tsx` clears only the matching session (customer vs. admin) and ignores failed login/register attempts.

## Key Directories
- `src/pages/storefront/` — Home, Catalog, Product Detail, Cart, Checkout, Payment Status, Support & Legal pages
- `src/pages/auth/` — Login, Register, Forgot Password, Reset Password, Verify Email
- `src/pages/account/` — Overview, Profile, Addresses, Orders, Order Details, Track Order, Wishlist, Reviews, Notifications, Payment Methods
- `src/pages/admin/` — Protected Operations & Admin Dashboard (20 pages)
- `src/services/api/` — Typed Axios service modules (`client`, `endpoints`, `auth`, `catalog`, `orders`, `account`, `support`, `admin`)
- `src/utils/cloudinary.ts` — Automatic `f_auto,q_auto,dpr_auto` URL optimizer and responsive `srcSet` builder

## Vercel Deployment
1. Import the repo in Vercel and set **Root Directory** to `frontend`.
2. Framework Preset: **Vite** | Build Command: `npm run build` | Output Directory: `dist`.
3. `frontend/vercel.json` is pre-configured with SPA rewrites (so refreshing `/admin/*`, `/account/*`, or `/products/:slug` never 404s) and security headers.
4. Add `VITE_API_URL`, `VITE_DATA_MODE=api`, and `VITE_PAYSTACK_PUBLIC_KEY` in Vercel Environment Variables.

## Scripts
- `npm run dev` — Start Vite dev server with HMR
- `npm run build` — Type-check (`tsc -b`) and build production bundle to `dist/`
- `npm run preview` — Preview production build locally
