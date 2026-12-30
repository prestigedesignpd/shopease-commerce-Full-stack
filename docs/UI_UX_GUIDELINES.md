# ShopEase — UI/UX Guidelines

## 1. Product experience
The interface should feel like a credible, custom-built Nigerian shopping platform: approachable, efficient, product-led and trustworthy. Avoid a generic marketplace template, excessive decoration, oversized marketing copy and unnecessary friction.

## 2. Responsive strategy
Design mobile-first, then enhance for tablet and desktop. Test at narrow mobile widths, common phone widths, tablets, laptops and wide desktop screens. Prevent horizontal overflow and ensure sticky elements do not obscure content.

## 3. Storefront information architecture
Primary customer journeys:
- Discover: homepage, categories, deals, search and curated collections.
- Evaluate: product detail, images, variants, source and delivery information.
- Purchase: cart, address, checkout quote and Paystack payment.
- Follow: order history, order detail, shipment milestones and local delivery tracking.
- Return: wishlist, reviews, profile and saved addresses.

## 4. Product listing and cards
- Use consistent image ratios and object-fit behaviour.
- Show readable name, price, valid discount and source/delivery context.
- Show ratings/review counts only when real and moderated.
- Keep wishlist and add-to-cart controls easy to reach.
- Filters should be a drawer/bottom sheet on mobile and a sidebar or drawer on desktop.
- Sorting must be clearly discoverable.
- Preserve filter state when navigating product details where practical.

## 5. Product details
Include image gallery, product name, current price, variant selection, quantity, stock/availability state, source, honest delivery estimate, key specifications, description, returns/support information and related products. Do not hide important shipping conditions below misleading claims.

## 6. Cart and checkout
- Make line items, quantities, prices and source visible.
- Revalidate the cart on the server.
- Show a clear itemized quote and explain any applicable shipping/handling charges.
- Make address entry and review straightforward.
- Show payment progress, success, failure and retry states.
- Never show success solely because the customer returned from Paystack.

## 7. Admin UX
Admin interfaces prioritize operational clarity over marketing. Use searchable/filterable tables, clear status labels, detail views, audit history, bulk actions only where safe, confirmation for destructive/high-impact actions and responsive layouts suitable for warehouse staff on tablets/phones.

## 8. States and feedback
Every data-driven screen should define loading, skeleton, empty, error, retry, success, disabled and permission-denied states. Use clear non-technical messages and avoid silent failures.

## 9. Accessibility
Use semantic landmarks, proper heading order, labels, keyboard navigation, visible focus, sufficient contrast, descriptive image alternatives and accessible dialog behaviour. Do not rely on color alone to convey status.

## 10. Content and trust
Use plain English and clear NGN formatting. Explain China sourcing and delivery stages honestly. Do not invent urgency, stock scarcity, testimonials, ratings, delivery guarantees, supplier endorsements or discount claims.
