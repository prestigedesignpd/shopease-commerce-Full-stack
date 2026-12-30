# ShopEase — Paystack Payment Flow

## 1. Principles
Paystack processes customer payments. ShopEase's backend is the authority for order totals and payment status. A browser redirect, query parameter or screenshot is never proof of payment.

## 2. Recommended flow
1. Customer submits checkout details.
2. Backend authenticates the customer and validates cart lines, product status, quantities, address, coupon and fulfilment eligibility.
3. Backend calculates the authoritative order quote and creates an order/payment attempt in a pending state.
4. Backend initializes a Paystack transaction using the server-calculated amount and NGN currency.
5. Backend stores the Paystack reference and returns only the information required to redirect the customer.
6. Customer completes payment on Paystack.
7. Backend verifies the transaction with Paystack and/or receives a signed webhook.
8. Backend validates reference, amount, currency, status and association with the expected order.
9. Backend marks the payment successful once, records verification details and triggers the permitted order transition.
10. Frontend displays the result based on the backend's verified status.

## 3. Webhook security
- Preserve the raw request body for signature verification.
- Verify the Paystack signature using the configured secret and the provider's documented algorithm/header.
- Reject invalid signatures.
- Process events idempotently using provider event/reference identifiers.
- Do not trust event payload fields until signature and transaction verification requirements are satisfied.
- Return appropriate success responses for already-processed valid events to prevent endless retries.

## 4. Reconciliation
Handle callback and webhook arrival in either order. Both paths must call a shared idempotent verification/reconciliation service. Prevent duplicate payment records, duplicate stock reservation, duplicate fulfilment or repeated notifications.

## 5. Amounts and currency
- Use integer kobo for NGN amounts.
- Confirm Paystack's expected amount unit from current provider documentation and convert exactly once.
- Validate amount and currency against the pending payment record.
- Store the quoted amount and currency snapshot.
- Do not change a pending transaction amount without creating a new valid payment attempt.

## 6. Failure, cancellation and timeout
Represent failed, abandoned, expired and pending payments distinctly. Define how unpaid orders expire and how stock reservations are released. Do not mark a cancelled browser session as a failed payment unless provider verification supports that conclusion.

## 7. Refunds
Refund initiation must be authorized, validated against the original successful transaction and recorded with provider references and status. Handle pending, successful and failed refunds. Keep refund status separate from order fulfilment status.

## 8. Secrets and compliance
Keep Paystack secret keys server-side only. Never store card numbers, CVV or raw card credentials. Use test keys in development and controlled live keys in production. Review Paystack's current documentation before implementation because provider requirements can change.
