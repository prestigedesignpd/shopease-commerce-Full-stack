# Frontend → Backend Integration Guide

The ShopEase frontend is configured to connect cleanly to the Node.js/Express REST API without touching page layouts or UI components.

## 1. Environment Variables
Copy `frontend/.env.example` to `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
VITE_DATA_MODE=mock   # switch to "api" when backend endpoints are ready
```

Access these exclusively through `src/config/env.ts` (`env.apiUrl`, `env.dataMode`, `env.isApiMode`, `env.isMockMode`).

## 2. Prepared Infrastructure
- **HTTP Client:** `src/services/api/client.ts` (`apiClient` with `withCredentials: true`, normalized `NormalizedApiError`, and global HTTP `401` handler already wired in `src/main.tsx`).
- **Endpoint Registry:** `src/services/api/endpoints.ts` (`API_ENDPOINTS` — single source of truth for Auth, Products, Categories, Cart, Orders, Tracking, Paystack Payments, Account, Support, and Admin routes).
- **Response Envelopes:** `src/types/api.ts` (`ApiResponse<T>`, `ApiErrorEnvelope`, `NormalizedApiError`).
- **Server-State Caching:** `src/lib/queryClient.ts` (`QueryClientProvider` wrapped around `<App />` in `src/main.tsx`).
- **Route Guards:** `src/components/auth/RouteGuards.tsx` (`<RequireAuth />` for `/account/*`, `<RequireAdmin />` for `/admin/*`).
- **Security Helpers:** `src/utils/security.ts` (`escapeHtml()` for print templates, `sanitizeRedirectPath()` for safe redirects).

## 3. Swapping Mock Data Out Cleanly (Zero Broken UI)
Do **not** delete `src/data/mock/` until each corresponding backend endpoint is live and verified. Migrate domain by domain:

1. **Auth (`auth.store.ts`):**
   - Replace `login`, `register`, `logout`, `adminLogin`, `adminLogout` with calls to `API_ENDPOINTS.auth.*` and `API_ENDPOINTS.admin.login`.
   - Call `GET /auth/me` on app boot and remove `DEFAULT_DEMO_USER` auto-login.
2. **Catalog (`product.service.ts`, `category.service.ts`, `homepage.service.ts`):**
   - Add `api/product.api.service.ts` and switch exports using `env.isApiMode`.
   - Move remaining direct `mockProducts` / `mockCategories` imports in admin & account pages to read from `productService` / `categoryService`.
3. **Orders & Tracking (`order.store.ts` → `order.service.ts`):**
   - Replace client-side `createOrder`, `cancelOrder`, `submitReturnRequest`, and `findByQuery` with `API_ENDPOINTS.orders.*` and `API_ENDPOINTS.orders.track`.
4. **Payments (`CheckoutPage.tsx`, `PaymentStatusPages.tsx`):**
   - Call `POST /payments/paystack/initialize` to get the Paystack `authorization_url`.
   - Verify on return via `GET /payments/paystack/verify/:reference` (never trust browser redirects alone).
5. **Support & Reviews:**
   - Wire `ContactUsPage.tsx` → `POST /support/tickets`.
   - Wire `HelpCenterPage.tsx` & `FaqsPage.tsx` → `GET /support/faqs` (keep static legal copy in `LegalPages.tsx` or CMS).
   - Once all consumers use services/hooks, delete `src/data/mock/` and `src/services/mock/` cleanly in one commit.

## 4. Security Checklist Before Go-Live
- HTTP-only, `Secure`, `SameSite=Lax|Strict` session cookies on the backend.
- Real RBAC middleware on `/api/admin/*` and ownership checks on `/api/account/*`.
- Server-side calculation of prices, discounts, shipping fees, and exchange-rate locks.
- Paystack webhook HMAC-SHA512 signature verification against the raw request body with idempotency.
- Rate limiting on auth, payment init, contact, and tracking endpoints.
