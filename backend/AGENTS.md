# ShopEase Backend — Agent Instructions

## Scope
This file governs work inside `backend/`. The backend is the authoritative application layer for business rules, data persistence, payments, permissions, inventory, fulfilment, and operations.

## Stack
Node.js, Express, TypeScript, and Supabase (PostgreSQL) via `@supabase/supabase-js` (server-side service role only). Use the existing package setup and conventions. Do not migrate frameworks or databases without explicit approval.

## Before coding
Read the root `../AGENTS.md` and relevant documents:
- `../docs/SYSTEM_ARCHITECTURE.md`
- `../docs/DATABASE_SCHEMA.md`
- `../docs/API_DOCUMENTATION.md`
- `../docs/BUSINESS_LOGIC.md`
- `../docs/PAYMENT_FLOW.md`
- `../docs/ORDER_AND_SHIPPING_FLOW.md`
- `../docs/SECURITY_GUIDELINES.md`

Inspect current models, routes, controllers, services, middleware, validators, and tests before adding new ones.

## Layering
- Routes define URL and middleware composition.
- Controllers translate HTTP requests/responses.
- Services implement business rules and coordinate persistence/integrations.
- Models define persistence structure and indexes.
- Validators validate request data.
- Middleware handles authentication, authorization, rate limits, and common request concerns.
- Config modules validate and expose environment configuration.

Keep controllers thin. Avoid embedding business rules in route handlers or Mongoose hooks where a service is clearer.

## Data integrity
- Use Mongoose schemas with explicit types, validation, timestamps, and indexes.
- Use references or embedded records intentionally; document the choice.
- Use transactions for multi-document operations that must succeed or fail together, where the MongoDB deployment supports transactions.
- Design idempotency for payment webhooks and other retryable operations.
- Record status history for important order, payment, purchase, warehouse, shipment, and delivery transitions.
- Use optimistic concurrency or conditional updates where race conditions could oversell stock or duplicate allocation.
- Do not assume one order equals one shipment.
- Do not mix customer orders with supplier purchase orders.
- Store monetary values as integer minor units with currency codes and explicit conversion rules.
- Store timestamps in UTC.

## Authentication and authorization
- Hash passwords securely; never store plaintext passwords.
- Validate credentials and issue tokens/sessions using the approved strategy.
- Enforce role and resource ownership checks on every protected endpoint.
- Use least-privilege roles for operational staff.
- Never trust role, user ID, price, order total, payment status, or ownership values supplied by the client.
- Rate-limit authentication and other abuse-sensitive routes.

## Payments
- Initialize Paystack transactions on the server using a server-calculated amount.
- Verify transactions server-side before marking a payment successful.
- Verify webhook signatures against the raw request body and configured secret.
- Make webhook handlers idempotent and safe for repeated delivery.
- Reconcile callback and webhook paths without double-crediting or double-fulfilling.
- Store Paystack references and relevant audit data, but never store card numbers, CVV, or other sensitive card data.
- A frontend redirect or success screen is not proof of payment.

## Uploads and external services
- Validate file size, MIME type, and allowed upload purpose.
- Upload through a controlled backend service to Cloudinary.
- Do not expose Cloudinary API secrets to the frontend.
- Treat supplier, freight, customs, and local delivery APIs as optional integrations. Manual admin workflows must work without them.
- Add timeouts, error handling, retries where safe, and structured logs for external calls.

## API standards
- Use consistent response and error envelopes as defined in `API_DOCUMENTATION.md`.
- Validate params, query strings, and bodies.
- Use correct HTTP status codes and pagination limits.
- Do not leak stack traces or internal database details to clients.
- Document every public or admin endpoint and its authorization requirement.

## Security and observability
- Configure CORS with explicit allowed origins.
- Use Helmet and rate limits.
- Keep secrets outside source control.
- Avoid logging credentials, access tokens, payment secrets, or unnecessary personal information.
- Log important admin actions and state transitions.
- Centralize error handling and environment validation.

## Quality checks
Before finishing:
- Run TypeScript checks and tests.
- Test authentication, authorization, invalid input, duplicate requests, and failure paths.
- Verify database indexes and migration/backfill implications.
- Update API and schema documentation.
- Confirm no secret or unsafe debug output was introduced.
