# ShopEase — REST API Contract

## 1. API conventions
Base path: `/api/v1` (recommended; align implementation and frontend configuration before first release).

- Use JSON for normal request/response bodies.
- Use HTTPS outside local development.
- Use ISO 8601 UTC timestamps.
- Use consistent lower-case resource paths and plural nouns.
- Validate all params, query strings and request bodies.
- Paginate collection endpoints.
- Document authorization requirements for every protected route.

## 2. Response envelope
Recommended success format:

```json
{
  "success": true,
  "data": {},
  "meta": {}
}
```

Recommended error format:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Please check the submitted information.",
    "details": []
  }
}
```

Do not expose stack traces, database internals or secrets.

## 3. Pagination
Use a consistent scheme, for example `page` and `limit`, with a bounded maximum limit. Return pagination metadata such as `page`, `limit`, `totalItems`, and `totalPages`. Use cursor pagination for high-volume event feeds if needed.

## 4. Suggested endpoint groups
These are proposed resource groups, not a claim that routes already exist. Final paths and payloads must be implemented and maintained consistently.

### Public catalog
- `GET /products`
- `GET /products/:slug`
- `GET /categories`
- `GET /categories/:slug`
- `GET /deals`
- `GET /search`

### Authentication and profile
- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/logout`
- `POST /auth/forgot-password`
- `POST /auth/reset-password`
- `POST /auth/verify-email`
- `GET /users/me`
- `PATCH /users/me`
- `GET /users/me/addresses`
- `POST /users/me/addresses`
- `PATCH /users/me/addresses/:addressId`
- `DELETE /users/me/addresses/:addressId`

### Cart and wishlist
- `GET /cart`
- `PUT /cart/items`
- `PATCH /cart/items/:itemId`
- `DELETE /cart/items/:itemId`
- `GET /wishlist`
- `POST /wishlist/items`
- `DELETE /wishlist/items/:productId`

### Checkout, orders and payments
- `POST /checkout/quote`
- `POST /orders`
- `GET /orders`
- `GET /orders/:orderId`
- `GET /orders/:orderId/tracking`
- `POST /payments/paystack/initialize`
- `GET /payments/:reference/verify`
- `POST /webhooks/paystack`

### Admin catalog and operations
- `/admin/products`
- `/admin/categories`
- `/admin/orders`
- `/admin/customers`
- `/admin/payments`
- `/admin/suppliers`
- `/admin/purchase-orders`
- `/admin/warehouses`
- `/admin/receipts`
- `/admin/shipments`
- `/admin/inventory`
- `/admin/deliveries`
- `/admin/promotions`
- `/admin/reports`
- `/admin/staff`
- `/admin/audit-logs`

Define exact methods and nested resources during implementation. Do not expose admin routes without server-side authorization.

## 5. Contract requirements
For each endpoint document:
- Method and path.
- Purpose.
- Authentication and required role.
- Path/query parameters.
- Request schema and validation.
- Success response schema.
- Possible error codes.
- Side effects and idempotency behaviour.
- Pagination and sorting rules where relevant.

## 6. API behaviour rules
- The backend calculates checkout quotes and final order totals.
- The backend validates coupons and product availability.
- The backend initializes Paystack payments and verifies transactions.
- The backend controls all state transitions.
- Use idempotency keys for operations that may be retried and could create duplicate financial or fulfilment effects.
- Never trust identifiers or ownership supplied by a client without checking them against the authenticated user.
