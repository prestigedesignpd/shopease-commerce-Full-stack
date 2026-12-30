# ShopEase — Project Overview

## 1. Product summary
ShopEase is a Nigeria-focused online shopping platform for affordable products sourced from China and products available in Nigerian stock. Customers browse products, pay in NGN, follow order progress, and receive local delivery.

The product combines a familiar e-commerce storefront with an operations platform that manages supplier purchasing, China warehouse receiving, inspection, consolidation, international freight, Nigeria warehouse inventory, and last-mile delivery.

## 2. Business model
ShopEase may sell:
- China-sourced products purchased or arranged after customer demand.
- Products already held in Nigeria inventory for faster fulfilment.
- Promotional and curated product collections.

The customer experience must clearly distinguish product source and the applicable delivery estimate. Do not promise a delivery window until the business has approved and configured it.

## 3. User groups
- Guest shopper: browses and searches public products.
- Customer: manages profile, addresses, cart, orders, payments, tracking, wishlist and reviews.
- Customer support: views permitted customer/order information and handles support workflows.
- Warehouse operator: receives, inspects, records and allocates goods.
- Procurement staff: manages suppliers and purchase orders.
- Logistics staff: manages consolidated shipments and local deliveries.
- Administrator: manages catalog, operations, staff, settings, reporting and permissions.

Roles and permissions must be explicitly defined in backend authorization.

## 4. Main capabilities
### Storefront
Homepage, product listing, category pages, search, product details, deals, cart, checkout, payment result pages, wishlist and informational pages.

### Customer account
Profile, saved addresses, order list, order details, tracking timeline, notifications, reviews and wishlist.

### Admin and operations
Catalog and categories, pricing, promotions, customers, orders, payments, suppliers, purchase orders, China warehouse, inspection, shipment consolidation, international shipment tracking, Nigeria warehouse, inventory, local deliveries, staff, reports and settings.

## 5. Out of scope unless separately approved
- Automated supplier ordering without a verified supplier integration.
- Automated customs clearance or freight booking without a verified provider.
- A customer-facing marketplace where third-party sellers independently manage fulfilment.
- Holding or processing card details directly.
- Guaranteed delivery dates not backed by operational data.

## 6. Success criteria
- Customers can discover products and understand source/delivery expectations.
- Checkout totals are calculated by the server and paid securely through Paystack.
- Operations staff can trace every purchased unit from supplier purchase through warehouse and shipment to customer delivery.
- Partial fulfilment and consolidated shipments are supported.
- Admin actions and financial/fulfilment state changes are auditable.
- The storefront and admin tools work on mobile and desktop.
