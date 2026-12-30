# ShopEase — Testing Guidelines

## 1. Testing layers
- Unit tests: pure utilities, validators, pricing rules, status transition rules and service logic.
- Integration tests: API routes, database interactions, authentication, authorization, uploads and payment reconciliation.
- End-to-end tests: customer shopping and operations workflows across the browser and API.
- Manual exploratory tests: responsive behaviour, accessibility, warehouse workflows and exception handling.

## 2. Critical scenarios
### Authentication
Registration, login, logout, verification, password reset, expired session, rate limiting and role restrictions.

### Catalog
Published/unpublished products, invalid variants, unavailable products, pagination, filtering, search and image failures.

### Checkout and payments
Server-side total calculation, changed price, invalid coupon, unavailable stock, payment initialization failure, invalid webhook signature, duplicate webhook, callback/webhook race, wrong amount/currency and refund lifecycle.

### Fulfilment
Multiple orders in one shipment, one order split across shipments, partial quantities, duplicate allocation prevention, damaged receipt, shipment delay, Nigeria receiving discrepancy and failed last-mile delivery.

### Authorization
Customer cannot access another customer's order. Warehouse staff cannot change payment settings. Support roles cannot perform privileged financial actions unless explicitly granted.

## 3. Test data
Use synthetic users, products, suppliers, orders and payment references. Never copy production personal or payment data into development/test environments.

## 4. Quality gates
Before merging:
- TypeScript checks pass.
- Lint and build pass.
- Relevant tests pass.
- Critical failure paths are covered.
- No secrets or debug statements are committed.
- API/schema docs are updated where needed.

## 5. Payment testing
Use Paystack test credentials and documented test scenarios. Never test with real customer card details. Verify idempotency and reconciliation behaviour before enabling live payments.
