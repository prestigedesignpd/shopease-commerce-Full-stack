# ShopEase — Database Schema Guide

> This document defines logical entities and relationships. Confirm exact fields, indexes, retention rules and transaction boundaries during implementation. Do not treat this as permission to add every field without review.

## 1. Modeling principles
- Use MongoDB ObjectIds for internal identifiers unless an established convention says otherwise.
- Add `createdAt` and `updatedAt` timestamps to operational documents.
- Store money as integer minor units plus ISO currency code (for NGN, kobo; for CNY, fen where applicable). Never store financial totals as JavaScript floating-point values.
- Store timestamps in UTC.
- Keep customer-facing order records separate from supplier procurement records.
- Use explicit status enums and status-history records for important workflows.
- Index fields used for lookup, filtering, sorting, uniqueness and joins.
- Apply retention and privacy policies to personal data and audit records.

## 2. Core collections
### User
Customer or staff identity, normalized email/phone, password hash or external identity reference, role, account status, verification timestamps and profile details. Do not store plaintext passwords.

### Address
User reference, recipient name, phone, address lines, city, state, postal code where applicable, delivery instructions and default flag. Validate required Nigerian delivery details.

### Category
Name, slug, description, image asset, parent category reference, active flag and sort order.

### Product
Name, slug, description, category references, media assets, SKU, variants, active/published state, source type (`CHINA` or `NIGERIA`), origin/sourcing metadata, pricing configuration, dimensions/weight where relevant, and customer-facing delivery guidance. Do not store unverified ratings or claims.

### ProductVariant
Product reference, SKU, option values, attributes, source/stock policy, and variant-specific identifiers. Decide whether variants are embedded or separate based on query and update needs.

### Cart
User or guest-cart identifier, line items with product/variant references and selected quantity. Revalidate product status, price and availability at checkout.

### Wishlist
User reference and product references. Prevent duplicate entries.

### Order
Customer reference, order number, address snapshot, line-item snapshots, currency, item subtotal, discount, shipping/handling/tax if applicable, total, payment state reference, fulfilment state, source breakdown, and status history. Preserve purchase-time descriptions/prices so later catalog edits do not rewrite historical orders.

### OrderItem
May be embedded in Order or separately modeled. Must capture product/variant reference, SKU/name snapshot, quantity, unit price, discount allocation, source, and fulfilled quantity. Support partial fulfilment.

### Payment
Order reference, provider, provider transaction reference, amount, currency, status, initialization/verification timestamps, webhook event identifiers and reconciliation data. Never store card credentials.

### Supplier
Supplier identity, contact details, location, status, internal notes and approved payment/terms metadata. Restrict access to staff roles.

### SupplierProduct
Supplier reference, supplier SKU, mapped ShopEase product/variant, supplier cost, currency, minimum order quantity, lead time and last verification timestamp.

### PurchaseOrder
Supplier reference, purchase order number, line items, ordered quantities, cost/currency, status, expected dates, receiving records and payment references. This is not a customer Order.

### Warehouse
Warehouse location/type, name, address, contact and active status. Distinguish China receiving/inspection locations from Nigeria storage locations.

### WarehouseReceipt / WarehouseItem
Purchase order reference, received item/variant, quantity expected/received, condition, batch/lot reference, photos, discrepancy notes, inspection status and location/bin. Preserve receipt history.

### Shipment
International shipment record with origin/destination, carrier or freight provider, shipment reference, mode, consolidated contents, package/weight/dimensions, dispatch/arrival estimates when confirmed, tracking events and status history.

### ShipmentAllocation
Join record connecting a shipment to one or more order items and allocated quantities. This many-to-many relationship is essential: one shipment can contain items from several orders and one order can be split across shipments.

### Inventory
Product/variant, warehouse, on-hand, reserved, available quantity, stock movement references and reconciliation metadata. Define atomic stock updates to prevent overselling.

### Delivery
Local delivery record, order/item allocations, destination snapshot, delivery partner, tracking/reference, status, proof-of-delivery metadata and history.

### Coupon / Promotion
Code or campaign, eligibility, discount type/value, limits, validity window, usage records and active state. Server validates all conditions.

### Notification
Recipient, channel, template/type, payload, delivery status and timestamps. Avoid storing unnecessary sensitive content.

### Review
Customer, product, order/item eligibility, rating, text, moderation state and timestamps. Enforce purchase/eligibility rules if required.

### AuditLog
Actor, action, target entity, before/after summary where safe, timestamp, request/correlation ID and source metadata. Do not log secrets.

## 3. Critical relationships
- User 1—many Orders.
- Order 1—many OrderItems.
- Order 1—many Payment attempts (if retries are supported).
- Supplier 1—many PurchaseOrders.
- PurchaseOrder 1—many receipt records.
- Shipment many—many OrderItems through ShipmentAllocation.
- Warehouse 1—many Inventory records.
- Order may have multiple Delivery records or fulfilment parcels.

## 4. Indexing guidance
Consider unique indexes for normalized user email, SKU, product slug, order number, supplier PO number, shipment reference and provider transaction reference. Add compound indexes for common admin filters such as status + createdAt, customer + createdAt, and warehouse + product/variant. Confirm uniqueness and sparse/partial-index behaviour before deployment.

## 5. Transaction and concurrency guidance
Use MongoDB transactions for multi-document operations that must be atomic, where the deployment supports them. Use conditional updates/atomic operators for inventory reservations, payment idempotency and shipment allocation. Never decrement stock based only on a stale frontend quantity.
