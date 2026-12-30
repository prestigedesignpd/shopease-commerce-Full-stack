export interface FaqItem {
  id: string
  category: FaqCategoryId
  question: string
  answer: string
  tags: string[]
}

export type FaqCategoryId =
  | 'orders'
  | 'shipping'
  | 'payments'
  | 'returns'
  | 'sourcing'
  | 'account'

export const FAQ_CATEGORIES: readonly {
  id: FaqCategoryId
  label: string
  description: string
}[] = [
  { id: 'orders', label: 'Orders & Tracking', description: 'Status updates, cancellations & partial fulfilment' },
  { id: 'shipping', label: 'Shipping & Customs', description: 'China-to-Nigeria air/sea freight & local delivery' },
  { id: 'payments', label: 'Payments & Pricing', description: 'Paystack checkout, NGN totals & exchange rates' },
  { id: 'returns', label: 'Returns & Refunds', description: '7-day return window, exchanges & refund timelines' },
  { id: 'sourcing', label: 'China Sourcing', description: 'Product origins, quality checks & consolidation' },
  { id: 'account', label: 'Account & Security', description: 'Sign in, saved addresses & data protection' },
]

export const SUPPORT_FAQS: readonly FaqItem[] = [
  // Orders
  {
    id: 'ord-1',
    category: 'orders',
    question: 'How do I track my ShopEase order?',
    answer:
      'Go to Track My Order or open Account → My Orders and select your order number. You will see step-by-step milestones covering payment verification, supplier purchase (for China-sourced items), warehouse receiving, international transit, Nigeria customs clearance, and last-mile dispatch.',
    tags: ['track', 'milestone', 'order number'],
  },
  {
    id: 'ord-2',
    category: 'orders',
    question: 'Why did my order arrive in separate packages?',
    answer:
      'ShopEase supports partial fulfilment. If your cart contains both Nigeria-stocked items (1–4 business days) and China-sourced items (7–21 days), or items ready from different suppliers, we ship available items first so you do not have to wait for the slowest item.',
    tags: ['partial', 'split', 'multiple packages'],
  },
  {
    id: 'ord-3',
    category: 'orders',
    question: 'Can I cancel or modify my order after paying?',
    answer:
      'Nigeria-stocked orders can be cancelled before warehouse dispatch. China-sourced orders can only be cancelled before the supplier purchasing order is placed. Once an item is in international transit, it cannot be cancelled mid-flight—you may request a return after delivery if eligible.',
    tags: ['cancel', 'modify', 'edit order'],
  },
  {
    id: 'ord-4',
    category: 'orders',
    question: 'Do I receive an invoice or order confirmation?',
    answer:
      'Yes. Once Paystack confirms your payment server-side, a confirmation email and downloadable order summary are saved inside Account → My Orders.',
    tags: ['receipt', 'invoice', 'email'],
  },

  // Shipping
  {
    id: 'shp-1',
    category: 'shipping',
    question: 'How long does shipping take from China vs Nigeria stock?',
    answer:
      'Nigeria-stocked items deliver in 1–4 business days within Lagos, Abuja, Port Harcourt, and major cities. China-sourced items take 7–21 days via consolidated Air Freight or 35–55 days via Sea Freight for bulky/heavy cargo, plus 1–3 days for local last-mile delivery.',
    tags: ['delivery time', 'eta', 'air', 'sea'],
  },
  {
    id: 'shp-2',
    category: 'shipping',
    question: 'Do I have to handle Nigerian customs clearance myself?',
    answer:
      'No. For standard ShopEase catalog orders, our freight partners handle consolidated export from China and customs clearance upon arrival in Lagos before handing your package to our local delivery hub.',
    tags: ['customs', 'clearing', 'duty'],
  },
  {
    id: 'shp-3',
    category: 'shipping',
    question: 'How is the delivery fee calculated?',
    answer:
      'Delivery fees depend on your destination state, product origin (Nigeria stock vs China import), package weight/volume, and freight mode. Estimated fees are shown on the Shipping page and final authoritative fees are calculated by the server at checkout.',
    tags: ['fee', 'cost', 'free shipping'],
  },
  {
    id: 'shp-4',
    category: 'shipping',
    question: 'Which Nigerian states do you deliver to?',
    answer:
      'We deliver to all 36 states and the FCT (Abuja) through our Lagos distribution hub and vetted nationwide last-mile courier partners.',
    tags: ['states', 'nationwide', 'lagos', 'abuja'],
  },

  // Payments
  {
    id: 'pay-1',
    category: 'payments',
    question: 'What payment methods are accepted on ShopEase?',
    answer:
      'Payments are processed securely through Paystack in Nigerian Naira (NGN). Supported channels include debit/credit cards (Visa, Mastercard, Verve), bank transfers, USSD, and mobile wallets supported by Paystack.',
    tags: ['paystack', 'card', 'transfer', 'ussd'],
  },
  {
    id: 'pay-2',
    category: 'payments',
    question: 'Why does my currency switcher show USD/GBP/EUR?',
    answer:
      'The multi-currency selector helps international shoppers estimate prices in 20 currencies. However, checkout charges are anchored in Nigerian Naira (NGN) and verified server-side via Paystack.',
    tags: ['currency', 'usd', 'ngn', 'exchange rate'],
  },
  {
    id: 'pay-3',
    category: 'payments',
    question: 'My card was debited but my order still says Pending. What should I do?',
    answer:
      'A browser redirect is not final proof of payment. Wait 2–5 minutes for Paystack webhook confirmation to complete automatically. If your order still shows Pending after 15 minutes, contact support with your Paystack transaction reference so we can verify and reconcile it.',
    tags: ['debited', 'pending', 'webhook'],
  },
  {
    id: 'pay-4',
    category: 'payments',
    question: 'Can the exchange rate change after I pay for a China-sourced item?',
    answer:
      'No. The applied exchange rate, source, and timestamp are locked once your order payment is confirmed. ShopEase never retroactively changes prices on already-paid orders.',
    tags: ['locked rate', 'price change'],
  },

  // Returns
  {
    id: 'ret-1',
    category: 'returns',
    question: 'What is the ShopEase return window?',
    answer:
      'Eligible unused items in their original packaging with tags and accessories may be requested for return within 7 calendar days of delivery.',
    tags: ['7 days', 'window', 'return'],
  },
  {
    id: 'ret-2',
    category: 'returns',
    question: 'Which items are non-returnable?',
    answer:
      'For hygiene and safety reasons, opened cosmetics, fragrances, undergarments, personal grooming blades, digital goods, and custom-sourced items cannot be returned unless they arrive damaged, defective, or materially different from the listing.',
    tags: ['exceptions', 'hygiene', 'non-returnable'],
  },
  {
    id: 'ret-3',
    category: 'returns',
    question: 'How long do refunds take to reflect?',
    answer:
      'Once our Lagos warehouse inspects and approves the returned item (1–2 business days), refunds are initiated immediately. Card refunds reflect in 3–7 business days, bank transfers in 1–3 business days, and store wallet credits are instant.',
    tags: ['refund time', 'bank', 'card'],
  },
  {
    id: 'ret-4',
    category: 'returns',
    question: 'What if my item arrives damaged or wrong?',
    answer:
      'Take clear photos or a short unboxing video within 48 hours of delivery and submit a ticket via Contact Us with your order number. Eligible damaged/incorrect items qualify for free replacement or full refund.',
    tags: ['damaged', 'wrong item', 'broken'],
  },

  // Sourcing
  {
    id: 'src-1',
    category: 'sourcing',
    question: 'How do I tell if a product is in Nigeria or China?',
    answer:
      'Each product card displays a small flag badge (Nigeria or China) and product detail pages display the estimated delivery window right beneath the price.',
    tags: ['flag', 'origin', 'stock'],
  },
  {
    id: 'src-2',
    category: 'sourcing',
    question: 'Are China-sourced items inspected before shipping?',
    answer:
      'Yes. Items are received at our partner consolidation warehouse in Guangzhou/Yiwu, checked against order quantities and visible defects, repacked for international transit, and assigned to a consolidated batch shipment.',
    tags: ['quality check', 'guangzhou', 'yiwu'],
  },
  {
    id: 'src-3',
    category: 'sourcing',
    question: 'Can I request a bulk or business sourcing quote?',
    answer:
      'Yes. Reach out through Contact Us and choose "Bulk / Wholesale Sourcing" with product links, target quantity, and preferred delivery state.',
    tags: ['bulk', 'wholesale', 'b2b'],
  },

  // Account
  {
    id: 'acc-1',
    category: 'account',
    question: 'How do I manage multiple delivery addresses?',
    answer:
      'Visit Account → Addresses to add, edit, delete, or set a default shipping address. Saved addresses automatically sync with Checkout.',
    tags: ['address', 'default', 'checkout'],
  },
  {
    id: 'acc-2',
    category: 'account',
    question: 'How does ShopEase protect my personal data?',
    answer:
      'Passwords are hashed securely, payment card details are never stored on ShopEase servers (handled by Paystack), and personal information is handled in accordance with our Privacy Policy.',
    tags: ['privacy', 'ndpr', 'security'],
  },
  {
    id: 'acc-3',
    category: 'account',
    question: 'I forgot my password. How do I reset it?',
    answer:
      'Click Sign In / Sign Up → Forgot Password, enter your registered email address, and follow the reset link sent to your inbox.',
    tags: ['password', 'reset', 'login'],
  },
]

export interface ShippingZone {
  id: string
  zone: string
  states: string[]
  localEta: string
  airEta: string
  seaEta: string
  localFeeNgn: number
  airFeePerKgNgn: number
  seaFeeCbmNote: string
}

export const SHIPPING_ZONES: readonly ShippingZone[] = [
  {
    id: 'lagos',
    zone: 'Lagos Metro',
    states: ['Lagos'],
    localEta: '1–2 business days',
    airEta: '7–14 days',
    seaEta: '35–48 days',
    localFeeNgn: 2000,
    airFeePerKgNgn: 11500,
    seaFeeCbmNote: 'Calculated by CBM at checkout',
  },
  {
    id: 'south-west',
    zone: 'South-West',
    states: ['Ogun', 'Oyo', 'Osun', 'Ondo', 'Ekiti'],
    localEta: '2–3 business days',
    airEta: '9–16 days',
    seaEta: '38–50 days',
    localFeeNgn: 3000,
    airFeePerKgNgn: 12500,
    seaFeeCbmNote: 'Lagos hub + regional dispatch',
  },
  {
    id: 'fct-north-central',
    zone: 'FCT & North-Central',
    states: ['Abuja (FCT)', 'Kwara', 'Kogi', 'Niger', 'Nasarawa', 'Benue', 'Plateau'],
    localEta: '2–4 business days',
    airEta: '10–18 days',
    seaEta: '40–52 days',
    localFeeNgn: 3800,
    airFeePerKgNgn: 13500,
    seaFeeCbmNote: 'Lagos hub + interstate cargo',
  },
  {
    id: 'south-south-east',
    zone: 'South-South & South-East',
    states: ['Rivers', 'Delta', 'Edo', 'Akwa Ibom', 'Cross River', 'Bayelsa', 'Enugu', 'Anambra', 'Imo', 'Abia', 'Ebonyi'],
    localEta: '2–4 business days',
    airEta: '10–18 days',
    seaEta: '40–52 days',
    localFeeNgn: 3800,
    airFeePerKgNgn: 13500,
    seaFeeCbmNote: 'Lagos hub + interstate cargo',
  },
  {
    id: 'north',
    zone: 'North-West & North-East',
    states: ['Kano', 'Kaduna', 'Katsina', 'Sokoto', 'Kebbi', 'Zamfara', 'Jigawa', 'Borno', 'Bauchi', 'Gombe', 'Adamawa', 'Taraba', 'Yobe'],
    localEta: '3–5 business days',
    airEta: '12–21 days',
    seaEta: '42–55 days',
    localFeeNgn: 4500,
    airFeePerKgNgn: 14500,
    seaFeeCbmNote: 'Extended northern courier line',
  },
]

export const FREIGHT_TIMELINE_STEPS = [
  { step: 1, title: 'Order Confirmed', desc: 'Paystack verifies payment server-side and locks your NGN rate.' },
  { step: 2, title: 'Supplier Purchase', desc: 'Items sourced from vetted China suppliers (skipped for NG stock).' },
  { step: 3, title: 'China Warehouse QC', desc: 'Received, inspected for defects, weighed, and consolidated.' },
  { step: 4, title: 'International Transit', desc: 'Air freight (7–21 days) or sea freight (35–55 days) to Lagos.' },
  { step: 5, title: 'Customs & NG Hub', desc: 'Cleared through customs and sorted at our Lagos fulfilment hub.' },
  { step: 6, title: 'Last-Mile Delivery', desc: 'Dispatched via courier directly to your doorstep anywhere in Nigeria.' },
] as const

export const RETURN_ELIGIBILITY_ROWS = [
  { category: 'Electronics & Gadgets', eligible: true, window: '7 days', condition: 'Unused, original box, seals & accessories intact (or defective)' },
  { category: 'Fashion, Shoes & Bags', eligible: true, window: '7 days', condition: 'Unworn, unwashed, tags attached, original shoebox/dustbag' },
  { category: 'Home & Kitchen Appliances', eligible: true, window: '7 days', condition: 'Unused with manuals & packaging; defective items fully covered' },
  { category: 'Phones & Accessories', eligible: true, window: '7 days', condition: 'Factory seal intact unless DOA / defective on arrival' },
  { category: 'Opened Beauty & Fragrances', eligible: false, window: '—', condition: 'Non-returnable for hygiene unless damaged or wrong item sent' },
  { category: 'Undergarments & Swimwear', eligible: false, window: '—', condition: 'Non-returnable for hygiene reasons' },
  { category: 'Custom / Special Orders', eligible: false, window: '—', condition: 'Non-returnable unless materially different from specification' },
] as const

export const REFUND_TIMELINES = [
  { method: 'ShopEase Wallet / Credit', timeline: 'Instant', note: 'Credited immediately after warehouse inspection approval' },
  { method: 'Bank Transfer (NIP)', timeline: '1–3 business days', note: 'Paid to verified account matching order customer name' },
  { method: 'Debit / Credit Card (Paystack)', timeline: '3–7 business days', note: 'Reversed to original card; bank posting times vary' },
  { method: 'USSD / Mobile Channel', timeline: '2–5 business days', note: 'Refunded via Paystack reversal or verified bank transfer' },
] as const

export const SUPPORT_HUBS = [
  {
    name: 'Lagos Fulfilment & Returns Hub',
    address: '14 Allen Avenue, Ikeja, Lagos, Nigeria',
    hours: 'Mon–Sat: 8:30 AM – 6:00 PM WAT',
    role: 'Local dispatch, returns inspection & pickup desk',
  },
  {
    name: 'Abuja Customer Service Desk',
    address: 'Plot 21, Aminu Kano Crescent, Wuse II, Abuja',
    hours: 'Mon–Fri: 9:00 AM – 5:30 PM WAT',
    role: 'Delivery support & corporate orders',
  },
  {
    name: 'Guangzhou Consolidation Partner',
    address: 'Baiyun District Logistics Park, Guangzhou, China',
    hours: 'Mon–Sat: 9:00 AM – 6:00 PM CST',
    role: 'Supplier receiving, QC check & air/sea consolidation',
  },
] as const
