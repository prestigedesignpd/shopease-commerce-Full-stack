# ShopEase — Order, Procurement and Shipping Workflow

## 1. Purpose
This workflow governs the journey from customer checkout through sourcing, China warehouse handling, consolidated international shipping, Nigeria warehouse handling and local delivery.

## 2. Separate business records
Never use one record to represent all of the following:
- Customer order: what the customer purchased from ShopEase.
- Supplier purchase order: what ShopEase buys from a supplier.
- Warehouse receipt: what physically arrived and was checked.
- International shipment: a consolidated freight movement.
- Shipment allocation: which order-item quantities are inside a shipment.
- Local delivery: the parcel movement to the customer's address.

## 3. Suggested China-sourced flow
1. Customer submits checkout.
2. Backend validates product, variant, quantity, address, price and delivery terms.
3. Payment is initialized and verified.
4. Paid order enters the approved processing state.
5. Procurement staff create or associate supplier purchase orders.
6. Supplier dispatches goods to the China receiving location.
7. Warehouse staff record received quantities, condition, photos and discrepancies.
8. Inspection is completed and accepted/rejected/held quantities are recorded.
9. Accepted goods are allocated to one or more consolidated shipments.
10. Shipment is dispatched and tracking events are recorded.
11. Shipment arrives in Nigeria and is received at the Nigeria warehouse.
12. Items are reconciled and allocated to local delivery parcels.
13. Delivery partner receives the parcel and status updates are recorded.
14. Proof of delivery or a delivery exception is recorded.
15. Order-item fulfilment quantities and order fulfilment status are updated.

## 4. Nigeria-stocked flow
1. Checkout validates available-to-sell inventory.
2. Backend reserves stock according to the approved reservation policy.
3. Payment is verified.
4. Warehouse picks and packs items.
5. Local delivery is created and assigned.
6. Delivery events and proof of delivery are recorded.
7. Inventory reservation is converted into a stock movement and order fulfilment is updated.

## 5. Consolidation relationship — mandatory
A shipment may contain items for many customer orders. A customer order may be split across multiple shipments. Implement a many-to-many allocation model with quantities.

Example:
- Shipment SHP-001 contains item quantities for orders ORD-101, ORD-102 and ORD-103.
- Order ORD-101 may also have remaining items in SHP-002.
- Each allocation records order item, shipment, quantity, status and relevant timestamps.

Never store only a single `shipmentId` on an order as the complete representation of fulfilment.

## 6. Partial fulfilment
Track ordered, allocated, received, dispatched and delivered quantities at order-item level. Do not mark an entire order delivered if only some items have been delivered. Derive aggregate order status from item-level fulfilment and permitted transitions.

## 7. Exceptions
Support and audit:
- Supplier delay or cancellation.
- Short/over receipt.
- Damaged or failed inspection.
- Missing item.
- Shipment delay, loss or damage.
- Customs or documentation hold.
- Nigeria warehouse discrepancy.
- Failed delivery, customer unavailable or address issue.
- Return, replacement and refund review.

## 8. Manual operations first
The initial release must allow staff to manage suppliers, purchase orders, receiving, inspection, consolidation, tracking and delivery manually through admin screens. Do not claim an integration exists until credentials, API documentation, sandbox testing and operational approval are available.
