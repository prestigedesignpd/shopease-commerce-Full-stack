# ShopEase Frontend — Agent Instructions

## Scope
This file governs work inside `frontend/`. The frontend is the customer storefront and admin interface in one React application, separated by route groups and layouts.

## Stack
React + Vite + TypeScript + Tailwind CSS. Use React Router for routing, Axios (or the established HTTP client) for API calls, TanStack Query for server state, Zustand for small client-state domains, React Hook Form + Zod for forms, and Lucide React for icons where already installed.

Do not add another UI framework or state library without approval.

## Before coding
Read the root `../AGENTS.md` and relevant documents:
- `../docs/UI_UX_GUIDELINES.md`
- `../docs/DESIGN_SYSTEM.md`
- `../docs/API_DOCUMENTATION.md`
- `../docs/BUSINESS_LOGIC.md`
- `../docs/PAYMENT_FLOW.md` or `../docs/ORDER_AND_SHIPPING_FLOW.md` when relevant.

Inspect existing components, routes, hooks, services, stores, and types before creating new ones.

## Application structure
Keep clear boundaries:
- `src/pages/storefront/`: public shopping pages.
- `src/pages/auth/`: sign-in, registration, recovery and verification.
- `src/pages/account/`: customer account pages.
- `src/pages/admin/`: admin and operations pages.
- `src/layouts/`: storefront, auth, customer account, and admin layouts as appropriate.
- `src/components/`: reusable UI and domain components.
- `src/services/`: API client and endpoint functions.
- `src/stores/`: client-only state such as cart presentation, wishlist presentation, and UI preferences.
- `src/types/`: API and domain types aligned with backend contracts.
- `src/hooks/`: reusable React hooks.
- `src/lib/`: configured libraries and helpers.

Keep admin and customer routes protected at the UI level for navigation, but remember that backend authorization is authoritative.

## Assets, images, icons and mock data
- Store logos in `src/assets/images/logo/`.
- Store banners in `src/assets/images/banners/`.
- Store product images in category-specific folders under `src/assets/images/products/`.
- Store category, promotion, payment, illustration, and placeholder images in their dedicated folders.
- Store custom SVG icons in `src/assets/icons/`; use Lucide React for standard interface icons.
- Store all frontend mock data in `src/data/mock/` with separate files for products, categories, customers, orders, payments, suppliers, shipments, inventory, deliveries, reviews, coupons, and notifications.
- Use realistic, consistent, properly typed development-only sample data.
- Never define large mock datasets inside React components.
- Never present fictional customer reviews, ratings, stock levels, shipping statuses, or promotional claims as verified real-world information.
- Use service modules to access data so pages remain independent of whether data comes from a mock service or the real API.
- Replace mock services with backend API services during integration; never use mock data as a silent fallback for failed production API requests.
- Never allow mock payment success or mock order fulfilment in production.
- Use descriptive lowercase kebab-case filenames, optimized WebP or AVIF where supported, consistent image dimensions, and image fallbacks.
- Before creating a new asset, icon, dataset, or component, check whether an appropriate existing resource can be reused.

## UI/UX requirements
- Design mobile-first and test common narrow, tablet, and desktop widths.
- Maintain a consistent visual system: spacing, typography, color tokens, radii, shadows, focus states, and interaction patterns.
- Avoid generic template styling, excessive gradients, unnecessary decoration, and overcrowded screens.
- Use high-quality product imagery with consistent aspect ratios and image fallbacks.
- Product cards must show clear product name, current price, any valid discount, and relevant delivery/source information.
- Do not invent reviews, ratings, stock levels, discounts, delivery dates, supplier claims, or trust badges.
- Make filters usable on mobile (drawer or bottom sheet); keep sorting discoverable.
- Ensure sticky navigation does not cover page content or form actions.
- Include loading skeletons, empty states, error states, retry actions, and confirmation feedback.
- Use semantic HTML, keyboard support, visible focus indicators, descriptive labels, and accessible contrast.
- Avoid hover-only interactions; mobile users must have equivalent functionality.

## Data and API rules
- Use the documented API contract. Do not guess endpoint paths or response shapes.
- Keep API calls in service modules, not scattered through page components.
- Use TanStack Query for remote/server state and cache invalidation.
- Use Zustand only for genuinely client-owned state. Do not duplicate the database as a second source of truth.
- Treat prices, discounts, delivery fees, order status, inventory, and payment status returned by the backend as authoritative.
- Never calculate a final payable amount as an authoritative client decision.
- Never set an order to paid or fulfilled from the browser.
- Do not store secrets in `VITE_` environment variables. Vite variables are public.

## Forms and validation
- Use React Hook Form and Zod when appropriate.
- Show field-level validation and a clear summary for submission failures.
- Prevent duplicate submissions while a request is in progress.
- Preserve user-entered values when safe to do so.
- Do not expose internal stack traces or raw server errors.

## Authentication and authorization
- Follow the backend's documented session/token strategy.
- Do not invent token storage rules. Prefer secure, HTTP-only cookies when supported by the backend architecture.
- Handle expired sessions and unauthorized responses consistently.
- Hide admin navigation from non-admin users, but never rely on this as security.

## Quality checks
Before finishing:
- Run TypeScript checks and production build.
- Test route access, loading, empty, error, and success states.
- Check mobile layout and keyboard navigation.
- Verify API integration against the actual backend.
- Update types and docs when API contracts change.
