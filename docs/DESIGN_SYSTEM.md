# ShopEase — Design System

## 1. Design direction
A modern, product-led commerce identity with a warm orange accent, dark neutral text, clean white surfaces and subtle grey backgrounds. The UI should feel polished and practical rather than overly futuristic or template-generated.

## 2. Initial design tokens
Treat these as proposed starting tokens and centralize them in CSS variables/Tailwind theme configuration. Confirm final values against the approved logo and design references.

- Primary orange: `#F45B32`
- Primary hover: `#D94A25`
- Text: `#202124`
- Muted text: `#6B7280`
- Page background: `#F7F7F8`
- Surface: `#FFFFFF`
- Border: `#E5E7EB`
- Success: `#15803D`
- Warning: `#B45309`
- Error: `#B91C1C`

Do not use status colors as decoration. Check text/background contrast.

## 3. Typography
Use a modern, highly legible sans-serif family. A practical pairing is Inter for interface/body text with a restrained display weight for headings. Use a consistent type scale and avoid too many font sizes or weights.

## 4. Spacing and layout
Use a consistent spacing scale based on 4px increments. Establish a readable content max-width, consistent page gutters, predictable section spacing and aligned product grids. Avoid arbitrary per-page spacing values.

## 5. Components
Create reusable variants for:
- Buttons: primary, secondary, outline, ghost, destructive, loading and disabled.
- Inputs: text, search, phone, password, select, checkbox and textarea.
- Product cards: default, compact and horizontal.
- Badges: discount, source, stock and status.
- Navigation: desktop header, mobile header, category navigation and bottom navigation.
- Feedback: toast, alert, skeleton, empty state and error state.
- Overlays: dialog, drawer, filter sheet and confirmation dialog.
- Data display: table, pagination, status timeline and summary cards.

## 6. Interaction
Provide hover, focus-visible, active, disabled and loading states. Motion should be subtle, purposeful and respect reduced-motion preferences. Never use hover as the only way to reveal a control.

## 7. Imagery
Use genuine product imagery with consistent cropping and sufficient resolution. Avoid mixing inconsistent image styles. Use placeholders/fallbacks when media is unavailable. Do not overlay excessive text on product images.

## 8. Responsive behaviour
- Mobile: compact header, full-width search, horizontally scrollable category chips, two-column product grid where space allows, filter bottom sheet, accessible bottom navigation.
- Tablet: adapt grid columns and navigation without cramped controls.
- Desktop: expanded navigation, optional filter sidebar and wider product grid.

## 9. Brand consistency
Use the approved ShopEase logo asset. Do not redraw, distort, recolor or add effects to the logo without approval. Keep icon stroke style and corner radii consistent.
