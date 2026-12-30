# ShopEase — Project Agent Instructions

## 1. Project mission
ShopEase is a Nigeria-focused cross-border commerce platform that enables customers to discover affordable products sourced from China and products stocked in Nigeria, pay in Nigerian naira (NGN), track fulfilment, and receive local delivery. The platform includes a customer storefront and a protected operations/admin dashboard.

The experience must be trustworthy, fast, mobile-first, accessible, and operationally realistic. Do not treat ShopEase as a generic single-warehouse online store.

## 2. Required technology
- Frontend: React, Vite, TypeScript, Tailwind CSS.
- Backend: Node.js, Express, TypeScript.
- Database: Supabase (PostgreSQL) — approved migration from initial MongoDB/Mongoose plan.
- Media: Cloudinary.
- Payments: Paystack.
- API style: REST over HTTPS.
- Authentication: server-issued, secure session/JWT strategy with role-based authorization.

Do not replace or introduce major infrastructure without explicit approval. Check the package manifests and existing code before adding dependencies.

## 3. Read-before-work protocol
Before implementing a task:
1. Read this file.
2. Read `frontend/AGENTS.md` or `backend/AGENTS.md`, depending on the files being changed. Read both for cross-stack work.
3. Read the relevant documents in `docs/`, especially database, API, business logic, payment, and shipping documents.
4. Inspect the existing implementation and tests. Extend existing patterns rather than creating duplicates.
5. Identify assumptions and unresolved business decisions. Do not silently invent operational rules.

## 4. Mandatory coding instructions
1. Read this root file before making changes.
2. Read `frontend/AGENTS.md` or `backend/AGENTS.md` before working in that application; read both for cross-stack work.
3. Read the relevant documents in `docs/` before implementing a feature.
4. Never create duplicate components, models, API endpoints, or utilities without checking existing files.
5. Never change the agreed technology stack without approval.
6. Never invent API endpoints or database fields that conflict with the documentation.
7. Keep frontend and backend types and API contracts consistent.
8. Never use mock data as a substitute for a completed real backend integration.
9. Never expose secret keys in frontend code.
10. Update relevant documentation when changing architecture, database models, APIs, or business rules.

## 5. Architecture boundaries
- `frontend/` contains presentation, client-side routing, client state, and API consumption. It must not contain secrets or authoritative business/payment logic.
- `backend/` owns authentication, authorization, validation, pricing, order state transitions, payment verification, stock changes, shipping allocation, and all privileged operations.
- MongoDB is the source of truth for persisted business records.
- Cloudinary stores media assets; MongoDB stores the resulting asset metadata and secure URLs.
- Paystack is the payment processor. A browser redirect is not proof of payment.
- External supplier, freight, customs, and delivery integrations must not be assumed to exist. The initial operating model is admin-managed/manual unless a verified integration is configured.

## 6. Assets, images, icons and mock data
- Store frontend assets under `frontend/src/assets/`; keep images, icons, and fonts in their dedicated directories.
- Store frontend development-only datasets under `frontend/src/data/mock/`.
- Use service modules to access data so pages can switch between mock services and real API services.
- Never import mock data directly into production pages or use it as a silent fallback for failed API requests.
- Never present fictional reviews, ratings, stock levels, shipping statuses, or promotional claims as verified real-world information.
- Never expose secret keys in frontend code or embed large images as base64 strings in components.
- Before creating an asset, icon, dataset, or reusable component, check existing resources and reuse them where appropriate.

## 7. Core domain rules
1. Customer orders and supplier purchasing orders are different business records.
2. One international consolidated shipment may contain items associated with multiple customer orders.
3. One customer order may be fulfilled through multiple shipments and local deliveries.
4. Partial fulfilment must be supported. Never assume an order is fulfilled in one shipment.
5. Keep product sourcing, purchasing, warehouse receiving, shipment allocation, Nigeria inventory, and last-mile delivery traceable.
6. Distinguish China-sourced products from Nigeria-stocked products in the data model and customer-facing delivery estimates.
7. All displayed totals are calculated or confirmed by the backend. The client may display estimates but cannot authoritatively set prices, discounts, shipping charges, payment status, stock, or fulfilment status.
8. Use explicit, auditable state transitions. Do not directly overwrite critical statuses without validation and history.
9. Store money using integer minor units where practical, with an explicit currency. Never use floating-point arithmetic for financial totals.
10. Store exchange-rate values with source, timestamp, and applied rate. Do not silently change the rate on an already-paid order.

## 8. Security and privacy
- Validate and normalize all incoming data on the server.
- Enforce authorization in backend middleware/services, not merely by hiding frontend controls.
- Hash passwords with a suitable password-hashing algorithm.
- Keep secrets in environment variables or a managed secret store.
- Never commit real `.env` files, credentials, tokens, private keys, or customer data.
- Verify Paystack webhook signatures using the raw request body and the configured secret.
- Make payment webhook processing idempotent.
- Apply rate limits to authentication, payment initialization, and sensitive endpoints.
- Avoid logging passwords, tokens, full payment credentials, or unnecessary personal data.
- Use least-privilege admin roles and record sensitive admin actions.

## 9. Engineering standards
- Use TypeScript strict mode and meaningful types; avoid `any`.
- Keep controllers thin. Put domain rules in services.
- Keep routes, controllers, services, models, validators, and shared types clearly separated.
- Use consistent naming, error formats, and HTTP status codes.
- Add loading, empty, error, success, and disabled states to user interfaces.
- Build responsive layouts from mobile upward.
- Use accessible labels, keyboard interactions, focus states, and adequate contrast.
- Avoid giant components and duplicated business logic.
- Do not add dependencies for functionality already provided by the stack without a clear reason.
- Do not leave placeholder buttons or fake success flows in production features.

## 10. Cross-stack contract
- API request/response shapes must be documented and typed.
- The frontend must consume the actual backend contract; do not create guessed endpoints.
- If a contract changes, update backend validation, API documentation, frontend types/services, and tests together.
- Use a consistent error envelope and pagination format.
- Dates must be stored consistently (UTC) and displayed in the user's locale.

## 11. Testing and completion
A task is complete only when:
- Type checking and relevant lint/build commands pass.
- Relevant unit/integration tests are added or updated.
- Authorization and invalid-input cases are considered.
- Responsive and accessibility states are checked for UI work.
- Documentation is updated when contracts, data models, workflows, or configuration change.
- No secrets, debug code, or unintended mock data remain.

## 12. Working method
Implement in small, reviewable steps. Explain material assumptions before encoding them. Prefer a secure, maintainable minimum implementation over speculative integrations. Do not claim a feature is complete when it is only a visual mockup or uses mock data.
