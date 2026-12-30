# ShopEase — Business Logic Rules

## 1. Product sourcing
Every sellable product or variant must have a clear fulfilment source:
- `CHINA`: sourced or procured through the China-side workflow.
- `NIGERIA`: available from Nigerian inventory.

A product may have different stock/fulfilment policies by variant. Do not assume all variants share the same source or availability.

## 2. Product lifecycle
Suggested states: draft, active, paused, archived. Only active products available for sale may be added to checkout. Revalidate product and variant status at checkout.

## 3. Pricing
- Define the selling price and currency explicitly.
- Store NGN using integer kobo; store foreign currency using its defined minor unit.
- Define the exchange-rate source, rate, timestamp, markup/fees and rounding rule.
- Keep the applied rate and price snapshot on a confirmed order.
- The backend recalculates totals at checkout.
- Explain whether listed prices include local delivery, international freight, customs-related costs or other fees. Never imply inclusion unless the business has decided and implemented it.
- Do not silently modify a paid order when catalog prices change.

## 4. Delivery estimates
Delivery estimates must be source-aware and configurable. Distinguish China sourcing/processing, international transit, Nigeria receiving and last-mile delivery. Show estimates as estimates unless operationally guaranteed. If no reliable estimate exists, show an honest explanatory message rather than inventing a date.

## 5. Stock and reservations
- Nigeria-stocked inventory should track on-hand, reserved and available quantities.
- China-sourced goods may be procured against demand or stocked in the China warehouse, depending on the approved operating model.
- Define when stock is reserved and released.
- Prevent overselling with atomic/conditional database updates.
- Reconcile discrepancies through auditable stock movements.

## 6. Promotions and coupons
The backend validates campaign dates, eligible products/categories, customer eligibility, minimum spend, usage limits, stacking rules and maximum discount. The frontend may preview but cannot authorize a discount.

## 7. Order lifecycle
Use explicit states and transitions. A suggested high-level flow:
`PENDING_PAYMENT` → `PAID` → `PROCESSING` → `PARTIALLY_FULFILLED` or `FULFILLED` → `DELIVERED`.

Additional states may include `CANCELLED`, `PAYMENT_FAILED`, `REFUND_PENDING`, `REFUNDED`, `ON_HOLD` and `REQUIRES_REVIEW`. Define permitted transitions and role permissions. Payment state and fulfilment state should be separate fields/domains.

## 8. Customer communication
Notify customers about meaningful events such as payment confirmation, procurement/processing milestones, warehouse receipt, international dispatch, Nigeria arrival, local dispatch, delivery exceptions and completion. Do not send duplicate messages when events are retried.
