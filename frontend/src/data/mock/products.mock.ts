export type ProductSource = 'CHINA' | 'NIGERIA'
export type ProductStatus = 'Published' | 'Draft' | 'Out of Stock'

export interface MockProduct {
  id: string
  name: string
  subtitle: string
  slug: string
  price: number
  originalPrice: number
  currency: 'NGN'
  image: string
  category: string
  categorySlug: string
  subcategory?: string
  brand?: string
  colors?: string[]
  sizes?: string[]
  status?: ProductStatus
  source: ProductSource
  deliveryEstimate: string
  rating: number
  reviewCount: number
  discount: number
  stock: number
  isFeatured: boolean
  isFlashDeal: boolean
  isPopular: boolean
  isBestSeller: boolean
  isNewArrival: boolean
}

const D = 'https://cdn.dummyjson.com/product-images'

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

function calcDiscount(price: number, originalPrice: number): number {
  if (originalPrice <= price) return 0
  return Math.round(((originalPrice - price) / originalPrice) * 100)
}

// Development-only sample data using verified transparent-background internet product images.
// Never present mock ratings, review counts, prices, or stock levels as verified live data.
const featuredProducts: MockProduct[] = [
  // --- 6 Flash Deals ---
  {
    id: 'PRD-001',
    name: 'Wireless Earbuds',
    subtitle: 'Bluetooth 5.3',
    slug: 'wireless-earbuds-bluetooth-5-3',
    price: 12999,
    originalPrice: 37000,
    currency: 'NGN',
    image: `${D}/mobile-accessories/apple-airpods/thumbnail.webp`,
    category: 'Electronics',
    categorySlug: 'electronics',
    source: 'CHINA',
    deliveryEstimate: '7–21 days',
    rating: 4.8,
    reviewCount: 1420,
    discount: 65,
    stock: 48,
    isFeatured: true,
    isFlashDeal: true,
    isPopular: false,
    isBestSeller: true,
    isNewArrival: false,
  },
  {
    id: 'PRD-002',
    name: 'Smart Watch Gold',
    subtitle: 'Series 4 Tracker',
    slug: 'smart-watch-gold-tracker',
    price: 14999,
    originalPrice: 38000,
    currency: 'NGN',
    image: `${D}/mobile-accessories/apple-watch-series-4-gold/thumbnail.webp`,
    category: 'Electronics',
    categorySlug: 'electronics',
    source: 'NIGERIA',
    deliveryEstimate: '1–4 days',
    rating: 4.7,
    reviewCount: 980,
    discount: 60,
    stock: 32,
    isFeatured: true,
    isFlashDeal: true,
    isPopular: false,
    isBestSeller: true,
    isNewArrival: false,
  },
  {
    id: 'PRD-003',
    name: 'MagSafe Phone Case',
    subtitle: 'Shockproof Silicone',
    slug: 'magsafe-phone-case-shockproof',
    price: 1999,
    originalPrice: 6500,
    currency: 'NGN',
    image: `${D}/mobile-accessories/iphone-12-silicone-case-with-magsafe-plum/thumbnail.webp`,
    category: 'Phones & Accessories',
    categorySlug: 'phones-accessories',
    source: 'NIGERIA',
    deliveryEstimate: '1–4 days',
    rating: 4.6,
    reviewCount: 2150,
    discount: 70,
    stock: 140,
    isFeatured: true,
    isFlashDeal: true,
    isPopular: false,
    isBestSeller: true,
    isNewArrival: false,
  },
  {
    id: 'PRD-004',
    name: 'Selfie Ring Lamp',
    subtitle: 'with Phone Holder',
    slug: 'selfie-ring-lamp-holder',
    price: 9999,
    originalPrice: 26000,
    currency: 'NGN',
    image: `${D}/mobile-accessories/selfie-lamp-with-iphone/thumbnail.webp`,
    category: 'Beauty & Care',
    categorySlug: 'beauty-personal-care',
    source: 'CHINA',
    deliveryEstimate: '7–21 days',
    rating: 4.7,
    reviewCount: 640,
    discount: 62,
    stock: 56,
    isFeatured: true,
    isFlashDeal: true,
    isPopular: false,
    isBestSeller: false,
    isNewArrival: true,
  },
  {
    id: 'PRD-005',
    name: 'Countertop Blender',
    subtitle: 'Boxed 2L Pro',
    slug: 'countertop-blender-2l-pro',
    price: 24999,
    originalPrice: 78000,
    currency: 'NGN',
    image: `${D}/kitchen-accessories/boxed-blender/thumbnail.webp`,
    category: 'Home & Living',
    categorySlug: 'home-living',
    source: 'CHINA',
    deliveryEstimate: '7–21 days',
    rating: 4.9,
    reviewCount: 830,
    discount: 68,
    stock: 22,
    isFeatured: true,
    isFlashDeal: true,
    isPopular: false,
    isBestSeller: true,
    isNewArrival: false,
  },
  {
    id: 'PRD-006',
    name: 'Smart Speaker Mini',
    subtitle: 'Portable Audio',
    slug: 'smart-speaker-mini-portable',
    price: 8999,
    originalPrice: 20000,
    currency: 'NGN',
    image: `${D}/mobile-accessories/apple-homepod-mini-cosmic-grey/thumbnail.webp`,
    category: 'Electronics',
    categorySlug: 'electronics',
    source: 'NIGERIA',
    deliveryEstimate: '1–4 days',
    rating: 4.6,
    reviewCount: 540,
    discount: 55,
    stock: 64,
    isFeatured: true,
    isFlashDeal: true,
    isPopular: false,
    isBestSeller: false,
    isNewArrival: true,
  },

  // --- 6 Popular Products ---
  {
    id: 'PRD-007',
    name: 'Over-Ear Headset',
    subtitle: 'Noise Cancelling',
    slug: 'over-ear-headset-anc',
    price: 34999,
    originalPrice: 69999,
    currency: 'NGN',
    image: `${D}/mobile-accessories/apple-airpods-max-silver/thumbnail.webp`,
    category: 'Electronics',
    categorySlug: 'electronics',
    source: 'CHINA',
    deliveryEstimate: '7–21 days',
    rating: 4.8,
    reviewCount: 2800,
    discount: 50,
    stock: 72,
    isFeatured: true,
    isFlashDeal: false,
    isPopular: true,
    isBestSeller: true,
    isNewArrival: false,
  },
  {
    id: 'PRD-008',
    name: 'White Backpack',
    subtitle: 'Faux Leather Daily',
    slug: 'white-faux-leather-backpack',
    price: 16999,
    originalPrice: 32999,
    currency: 'NGN',
    image: `${D}/womens-bags/white-faux-leather-backpack/thumbnail.webp`,
    category: 'Fashion & Clothing',
    categorySlug: 'fashion-clothing',
    source: 'CHINA',
    deliveryEstimate: '7–21 days',
    rating: 4.8,
    reviewCount: 1200,
    discount: 48,
    stock: 44,
    isFeatured: true,
    isFlashDeal: false,
    isPopular: true,
    isBestSeller: true,
    isNewArrival: true,
  },
  {
    id: 'PRD-009',
    name: 'iPhone 13 Pro',
    subtitle: '128GB Unlocked',
    slug: 'iphone-13-pro-128gb',
    price: 389999,
    originalPrice: 690000,
    currency: 'NGN',
    image: `${D}/smartphones/iphone-13-pro/thumbnail.webp`,
    category: 'Phones & Accessories',
    categorySlug: 'phones-accessories',
    source: 'CHINA',
    deliveryEstimate: '7–21 days',
    rating: 4.9,
    reviewCount: 1500,
    discount: 43,
    stock: 19,
    isFeatured: true,
    isFlashDeal: false,
    isPopular: true,
    isBestSeller: true,
    isNewArrival: true,
  },
  {
    id: 'PRD-010',
    name: 'Casual Slippers',
    subtitle: 'Black & Brown',
    slug: 'casual-slippers-comfort',
    price: 6999,
    originalPrice: 14500,
    currency: 'NGN',
    image: `${D}/womens-shoes/black-&-brown-slipper/thumbnail.webp`,
    category: 'Fashion & Clothing',
    categorySlug: 'fashion-clothing',
    source: 'NIGERIA',
    deliveryEstimate: '1–4 days',
    rating: 4.7,
    reviewCount: 980,
    discount: 52,
    stock: 85,
    isFeatured: true,
    isFlashDeal: false,
    isPopular: true,
    isBestSeller: false,
    isNewArrival: false,
  },
  {
    id: 'PRD-011',
    name: 'Luxury Perfume',
    subtitle: 'Eau De Parfum',
    slug: 'luxury-perfume-edp',
    price: 17999,
    originalPrice: 34000,
    currency: 'NGN',
    image: `${D}/fragrances/chanel-coco-noir-eau-de/thumbnail.webp`,
    category: 'Beauty & Care',
    categorySlug: 'beauty-personal-care',
    source: 'NIGERIA',
    deliveryEstimate: '1–4 days',
    rating: 4.8,
    reviewCount: 700,
    discount: 47,
    stock: 61,
    isFeatured: true,
    isFlashDeal: false,
    isPopular: true,
    isBestSeller: true,
    isNewArrival: false,
  },
  {
    id: 'PRD-012',
    name: 'Hand Blender',
    subtitle: 'Multi-Function',
    slug: 'hand-blender-multi-function',
    price: 14999,
    originalPrice: 37000,
    currency: 'NGN',
    image: `${D}/kitchen-accessories/hand-blender/thumbnail.webp`,
    category: 'Home & Living',
    categorySlug: 'home-living',
    source: 'CHINA',
    deliveryEstimate: '7–21 days',
    rating: 4.7,
    reviewCount: 915,
    discount: 60,
    stock: 29,
    isFeatured: true,
    isFlashDeal: false,
    isPopular: true,
    isBestSeller: true,
    isNewArrival: false,
  },
]

interface CategorySeedItem {
  name: string
  subtitle: string
  price: number
  originalPrice: number
  image: string
  source: ProductSource
  rating: number
  reviewCount: number
  isFlashDeal?: boolean
  isPopular?: boolean
  isBestSeller?: boolean
  isNewArrival?: boolean
}

interface CategorySeedGroup {
  category: string
  categorySlug: string
  items: CategorySeedItem[]
}

const catalogSeedGroups: CategorySeedGroup[] = [
  {
    category: 'Phones & Accessories',
    categorySlug: 'phones-accessories',
    items: [
      { name: 'Samsung Galaxy S10', subtitle: '128GB Dual SIM', price: 145000, originalPrice: 210000, image: `${D}/smartphones/samsung-galaxy-s10/thumbnail.webp`, source: 'NIGERIA', rating: 4.7, reviewCount: 540, isBestSeller: true },
      { name: 'Oppo F19 Pro Plus', subtitle: '5G AMOLED', price: 118000, originalPrice: 175000, image: `${D}/smartphones/oppo-f19-pro-plus/thumbnail.webp`, source: 'CHINA', rating: 4.6, reviewCount: 380, isNewArrival: true },
      { name: 'Realme XT', subtitle: '64MP Quad Cam', price: 96000, originalPrice: 148000, image: `${D}/smartphones/realme-xt/thumbnail.webp`, source: 'CHINA', rating: 4.6, reviewCount: 410 },
      { name: 'MagSafe Battery Pack', subtitle: 'Snap-On Wireless', price: 14500, originalPrice: 28000, image: `${D}/mobile-accessories/apple-magsafe-battery-pack/thumbnail.webp`, source: 'CHINA', rating: 4.7, reviewCount: 680, isFlashDeal: true },
      { name: 'Fast Phone Charger', subtitle: '20W USB-C Adapter', price: 6500, originalPrice: 12000, image: `${D}/mobile-accessories/apple-iphone-charger/thumbnail.webp`, source: 'NIGERIA', rating: 4.8, reviewCount: 920 },
      { name: 'AirPower Pad', subtitle: 'Wireless Trio Mat', price: 16900, originalPrice: 32000, image: `${D}/mobile-accessories/apple-airpower-wireless-charger/thumbnail.webp`, source: 'CHINA', rating: 4.5, reviewCount: 245 },
      { name: 'Selfie Stick Monopod', subtitle: 'Extendable Grip', price: 4800, originalPrice: 9500, image: `${D}/mobile-accessories/selfie-stick-monopod/thumbnail.webp`, source: 'NIGERIA', rating: 4.6, reviewCount: 310 },
      { name: 'iPhone X 64GB', subtitle: 'Face ID Silver', price: 175000, originalPrice: 260000, image: `${D}/smartphones/iphone-x/thumbnail.webp`, source: 'NIGERIA', rating: 4.7, reviewCount: 615 },
      { name: 'Oppo A57', subtitle: 'Long Battery', price: 69000, originalPrice: 105000, image: `${D}/smartphones/oppo-a57/thumbnail.webp`, source: 'CHINA', rating: 4.5, reviewCount: 270 },
      { name: 'Realme C35', subtitle: '50MP AI Camera', price: 78000, originalPrice: 118000, image: `${D}/smartphones/realme-c35/thumbnail.webp`, source: 'NIGERIA', rating: 4.6, reviewCount: 330 },
    ],
  },
  {
    category: 'Electronics',
    categorySlug: 'electronics',
    items: [
      { name: 'Amazon Echo Plus', subtitle: 'Smart Hub Audio', price: 24500, originalPrice: 44000, image: `${D}/mobile-accessories/amazon-echo-plus/thumbnail.webp`, source: 'CHINA', rating: 4.7, reviewCount: 410, isBestSeller: true },
      { name: 'Beats Flex Earphones', subtitle: 'Neckband Wireless', price: 15500, originalPrice: 29000, image: `${D}/mobile-accessories/beats-flex-wireless-earphones/thumbnail.webp`, source: 'NIGERIA', rating: 4.6, reviewCount: 530, isFlashDeal: true },
      { name: 'Camera Tripod Stand', subtitle: 'Pro Studio Mount', price: 18500, originalPrice: 35000, image: `${D}/mobile-accessories/tv-studio-camera-pedestal/thumbnail.webp`, source: 'CHINA', rating: 4.7, reviewCount: 220 },
      { name: 'Monopod Stabilizer', subtitle: 'Travel Gimbal', price: 11200, originalPrice: 22000, image: `${D}/mobile-accessories/monopod/thumbnail.webp`, source: 'CHINA', rating: 4.5, reviewCount: 195 },
      { name: 'MacBook Pro 14"', subtitle: 'Space Grey M-Pro', price: 790000, originalPrice: 1050000, image: `${D}/laptops/apple-macbook-pro-14-inch-space-grey/thumbnail.webp`, source: 'CHINA', rating: 4.9, reviewCount: 310, isPopular: true },
      { name: 'Dell XPS 13', subtitle: 'Ultra-Slim Laptop', price: 540000, originalPrice: 720000, image: `${D}/laptops/new-dell-xps-13-9300-laptop/thumbnail.webp`, source: 'CHINA', rating: 4.8, reviewCount: 240 },
      { name: 'iPad Mini Starlight', subtitle: '8.3" Retina Wi-Fi', price: 245000, originalPrice: 340000, image: `${D}/tablets/ipad-mini-2021-starlight/thumbnail.webp`, source: 'NIGERIA', rating: 4.8, reviewCount: 390, isNewArrival: true },
      { name: 'Galaxy Tab S8+', subtitle: 'AMOLED Display', price: 320000, originalPrice: 430000, image: `${D}/tablets/samsung-galaxy-tab-s8-plus-grey/thumbnail.webp`, source: 'CHINA', rating: 4.8, reviewCount: 185 },
    ],
  },
  {
    category: 'Fashion & Clothing',
    categorySlug: 'fashion-clothing',
    items: [
      { name: 'Air Jordan 1 Retro', subtitle: 'Red & Black High', price: 32500, originalPrice: 58000, image: `${D}/mens-shoes/nike-air-jordan-1-red-and-black/thumbnail.webp`, source: 'CHINA', rating: 4.9, reviewCount: 840, isBestSeller: true, isPopular: true },
      { name: 'Puma Future Rider', subtitle: 'Classic Trainers', price: 26500, originalPrice: 48000, image: `${D}/mens-shoes/puma-future-rider-trainers/thumbnail.webp`, source: 'CHINA', rating: 4.7, reviewCount: 520, isNewArrival: true },
      { name: 'Off-White Sneakers', subtitle: 'Sport Low-Top', price: 22900, originalPrice: 42000, image: `${D}/mens-shoes/sports-sneakers-off-white-red/thumbnail.webp`, source: 'NIGERIA', rating: 4.7, reviewCount: 410 },
      { name: 'Blue Check Shirt', subtitle: 'Men Slim Cotton', price: 9500, originalPrice: 18000, image: `${D}/mens-shirts/blue-&-black-check-shirt/thumbnail.webp`, source: 'NIGERIA', rating: 4.6, reviewCount: 360 },
      { name: 'Leather Handbag', subtitle: 'Classic Black Tote', price: 18900, originalPrice: 36000, image: `${D}/womens-bags/women-handbag-black/thumbnail.webp`, source: 'CHINA', rating: 4.8, reviewCount: 495, isFlashDeal: true },
      { name: 'Blue Women Handbag', subtitle: 'Structured Strap', price: 16500, originalPrice: 31000, image: `${D}/womens-bags/blue-women's-handbag/thumbnail.webp`, source: 'CHINA', rating: 4.7, reviewCount: 280 },
      { name: 'Brown Leather Watch', subtitle: 'Minimalist Dial', price: 14500, originalPrice: 28000, image: `${D}/mens-watches/brown-leather-belt-watch/thumbnail.webp`, source: 'NIGERIA', rating: 4.8, reviewCount: 510 },
      { name: 'Gold Women Watch', subtitle: 'Elegant Bracelet', price: 15900, originalPrice: 30000, image: `${D}/womens-watches/watch-gold-for-women/thumbnail.webp`, source: 'CHINA', rating: 4.7, reviewCount: 340 },
      { name: 'Black Sunglasses', subtitle: 'UV400 Classic', price: 5400, originalPrice: 11000, image: `${D}/sunglasses/black-sun-glasses/thumbnail.webp`, source: 'NIGERIA', rating: 4.6, reviewCount: 620 },
      { name: 'Golden Heel Shoes', subtitle: 'Evening Edition', price: 19500, originalPrice: 36000, image: `${D}/womens-shoes/golden-shoes-woman/thumbnail.webp`, source: 'CHINA', rating: 4.6, reviewCount: 215 },
    ],
  },
  {
    category: 'Home & Living',
    categorySlug: 'home-living',
    items: [
      { name: 'Modern Fabric Sofa', subtitle: '3-Seater Grey', price: 245000, originalPrice: 360000, image: `${D}/furniture/annibale-colombo-sofa/thumbnail.webp`, source: 'NIGERIA', rating: 4.8, reviewCount: 210, isPopular: true },
      { name: 'Bedside Side Table', subtitle: 'Cherry Wood Finish', price: 42000, originalPrice: 68000, image: `${D}/furniture/bedside-table-african-cherry/thumbnail.webp`, source: 'NIGERIA', rating: 4.7, reviewCount: 165 },
      { name: 'Executive Chair', subtitle: 'Ergonomic Office', price: 68000, originalPrice: 105000, image: `${D}/furniture/knoll-saarinen-executive-conference-chair/thumbnail.webp`, source: 'CHINA', rating: 4.8, reviewCount: 290 },
      { name: 'Ambient Table Lamp', subtitle: 'Warm Bedside Glow', price: 12500, originalPrice: 24000, image: `${D}/home-decoration/table-lamp/thumbnail.webp`, source: 'CHINA', rating: 4.7, reviewCount: 440, isFlashDeal: true },
      { name: 'Ceramic Plant Pot', subtitle: 'Indoor Decor', price: 5900, originalPrice: 11500, image: `${D}/home-decoration/plant-pot/thumbnail.webp`, source: 'NIGERIA', rating: 4.6, reviewCount: 310 },
      { name: 'Showpiece Plant', subtitle: 'Minimalist Faux', price: 7500, originalPrice: 14500, image: `${D}/home-decoration/house-showpiece-plant/thumbnail.webp`, source: 'NIGERIA', rating: 4.5, reviewCount: 225 },
      { name: 'Microwave Oven', subtitle: 'Compact Countertop', price: 54000, originalPrice: 89000, image: `${D}/kitchen-accessories/microwave-oven/thumbnail.webp`, source: 'CHINA', rating: 4.8, reviewCount: 380, isBestSeller: true },
      { name: 'Electric Stove', subtitle: 'Portable Hotplate', price: 18500, originalPrice: 34000, image: `${D}/kitchen-accessories/electric-stove/thumbnail.webp`, source: 'NIGERIA', rating: 4.6, reviewCount: 510 },
      { name: 'Carbon Steel Wok', subtitle: 'Non-Stick 32cm', price: 14900, originalPrice: 28000, image: `${D}/kitchen-accessories/carbon-steel-wok/thumbnail.webp`, source: 'CHINA', rating: 4.7, reviewCount: 270 },
      { name: 'Silver Pot w/ Lid', subtitle: 'Glass Cap Steel', price: 16500, originalPrice: 31000, image: `${D}/kitchen-accessories/silver-pot-with-glass-cap/thumbnail.webp`, source: 'NIGERIA', rating: 4.7, reviewCount: 325 },
    ],
  },
  {
    category: 'Beauty & Care',
    categorySlug: 'beauty-personal-care',
    items: [
      { name: 'Eyeshadow Palette', subtitle: '12 Shades w/ Mirror', price: 7900, originalPrice: 15500, image: `${D}/beauty/eyeshadow-palette-with-mirror/thumbnail.webp`, source: 'NIGERIA', rating: 4.8, reviewCount: 640, isBestSeller: true },
      { name: 'Lash Mascara', subtitle: 'Volume Princess', price: 4500, originalPrice: 8900, image: `${D}/beauty/essence-mascara-lash-princess/thumbnail.webp`, source: 'NIGERIA', rating: 4.7, reviewCount: 720 },
      { name: 'Setting Powder', subtitle: 'Matte Canister', price: 5400, originalPrice: 10500, image: `${D}/beauty/powder-canister/thumbnail.webp`, source: 'CHINA', rating: 4.6, reviewCount: 310 },
      { name: 'Velvet Red Lipstick', subtitle: 'Long-Wear Shade', price: 3900, originalPrice: 7800, image: `${D}/beauty/red-lipstick/thumbnail.webp`, source: 'NIGERIA', rating: 4.7, reviewCount: 580, isFlashDeal: true },
      { name: 'Glossy Nail Polish', subtitle: 'Quick Dry Red', price: 2500, originalPrice: 5200, image: `${D}/beauty/red-nail-polish/thumbnail.webp`, source: 'NIGERIA', rating: 4.5, reviewCount: 290 },
      { name: 'CK One Fragrance', subtitle: 'Unisex 100ml', price: 22500, originalPrice: 39000, image: `${D}/fragrances/calvin-klein-ck-one/thumbnail.webp`, source: 'CHINA', rating: 4.8, reviewCount: 460 },
      { name: 'Gucci Bloom Eau', subtitle: 'Floral 100ml', price: 32500, originalPrice: 55000, image: `${D}/fragrances/gucci-bloom-eau-de/thumbnail.webp`, source: 'CHINA', rating: 4.9, reviewCount: 390, isPopular: true },
      { name: 'Dolce Shine EDP', subtitle: 'Fresh Citrus', price: 24900, originalPrice: 44000, image: `${D}/fragrances/dolce-shine-eau-de/thumbnail.webp`, source: 'CHINA', rating: 4.7, reviewCount: 265 },
      { name: 'Hand Soap Leaves', subtitle: 'Gentle Hydrating', price: 4200, originalPrice: 8200, image: `${D}/skin-care/attitude-super-leaves-hand-soap/thumbnail.webp`, source: 'NIGERIA', rating: 4.6, reviewCount: 330 },
      { name: 'Shea Body Wash', subtitle: 'Ultra Moisture', price: 6200, originalPrice: 11800, image: `${D}/skin-care/olay-ultra-moisture-shea-butter-body-wash/thumbnail.webp`, source: 'NIGERIA', rating: 4.8, reviewCount: 540 },
    ],
  },
  {
    category: 'Sports & Outdoors',
    categorySlug: 'sports-outdoors',
    items: [
      { name: 'Match Football', subtitle: 'Size 5 Pro Stitch', price: 11500, originalPrice: 22000, image: `${D}/sports-accessories/football/thumbnail.webp`, source: 'NIGERIA', rating: 4.8, reviewCount: 460, isBestSeller: true },
      { name: 'Pro Basketball', subtitle: 'Indoor / Outdoor', price: 13500, originalPrice: 25000, image: `${D}/sports-accessories/basketball/thumbnail.webp`, source: 'CHINA', rating: 4.7, reviewCount: 390, isFlashDeal: true },
      { name: 'Basketball Rim', subtitle: 'Wall Mount Hoop', price: 19500, originalPrice: 36000, image: `${D}/sports-accessories/basketball-rim/thumbnail.webp`, source: 'CHINA', rating: 4.6, reviewCount: 210 },
      { name: 'American Football', subtitle: 'Textured Grip', price: 9800, originalPrice: 18500, image: `${D}/sports-accessories/american-football/thumbnail.webp`, source: 'CHINA', rating: 4.6, reviewCount: 175 },
      { name: 'Baseball Glove', subtitle: 'Padded Leather', price: 14900, originalPrice: 28000, image: `${D}/sports-accessories/baseball-glove/thumbnail.webp`, source: 'CHINA', rating: 4.7, reviewCount: 145 },
      { name: 'Feather Shuttlecock', subtitle: 'Tube of 12', price: 6200, originalPrice: 12000, image: `${D}/sports-accessories/feather-shuttlecock/thumbnail.webp`, source: 'NIGERIA', rating: 4.6, reviewCount: 285 },
      { name: 'Cricket Bat Wood', subtitle: 'Full Size Match', price: 18500, originalPrice: 34000, image: `${D}/sports-accessories/cricket-bat/thumbnail.webp`, source: 'CHINA', rating: 4.7, reviewCount: 160 },
      { name: 'Cricket Helmet', subtitle: 'Steel Grille Guard', price: 15900, originalPrice: 29500, image: `${D}/sports-accessories/cricket-helmet/thumbnail.webp`, source: 'CHINA', rating: 4.6, reviewCount: 130 },
      { name: 'Metal Baseball Bat', subtitle: 'Alloy Lightweight', price: 12900, originalPrice: 24500, image: `${D}/sports-accessories/metal-baseball-bat/thumbnail.webp`, source: 'CHINA', rating: 4.5, reviewCount: 190 },
      { name: 'Iron Golf Club', subtitle: 'Precision Shaft', price: 24500, originalPrice: 46000, image: `${D}/sports-accessories/iron-golf/thumbnail.webp`, source: 'CHINA', rating: 4.8, reviewCount: 120 },
      { name: 'Golf Ball Pack', subtitle: 'Tour Soft 6pc', price: 5400, originalPrice: 10500, image: `${D}/sports-accessories/golf-ball/thumbnail.webp`, source: 'NIGERIA', rating: 4.6, reviewCount: 240 },
      { name: 'Baseball Match Ball', subtitle: 'Cork Core', price: 3200, originalPrice: 6400, image: `${D}/sports-accessories/baseball-ball/thumbnail.webp`, source: 'NIGERIA', rating: 4.5, reviewCount: 180 },
    ],
  },
  {
    category: 'Laptops & Tablets',
    categorySlug: 'toys-games',
    items: [
      { name: 'Asus Zenbook Duo', subtitle: 'Dual Screen Pro', price: 890000, originalPrice: 1180000, image: `${D}/laptops/asus-zenbook-pro-dual-screen-laptop/thumbnail.webp`, source: 'CHINA', rating: 4.9, reviewCount: 190, isBestSeller: true },
      { name: 'Huawei Matebook X', subtitle: '3K FullView', price: 580000, originalPrice: 760000, image: `${D}/laptops/huawei-matebook-x-pro/thumbnail.webp`, source: 'CHINA', rating: 4.8, reviewCount: 240 },
      { name: 'Lenovo Yoga 920', subtitle: '2-in-1 Touch', price: 420000, originalPrice: 590000, image: `${D}/laptops/lenovo-yoga-920/thumbnail.webp`, source: 'NIGERIA', rating: 4.7, reviewCount: 310 },
      { name: 'Galaxy Tab White', subtitle: '10.4" Media Tab', price: 145000, originalPrice: 210000, image: `${D}/tablets/samsung-galaxy-tab-white/thumbnail.webp`, source: 'NIGERIA', rating: 4.6, reviewCount: 380, isFlashDeal: true },
      { name: 'MacBook Pro 14"', subtitle: 'Liquid Retina XDR', price: 790000, originalPrice: 1050000, image: `${D}/laptops/apple-macbook-pro-14-inch-space-grey/thumbnail.webp`, source: 'CHINA', rating: 4.9, reviewCount: 420 },
      { name: 'Dell XPS 13 9300', subtitle: 'InfinityEdge FHD', price: 540000, originalPrice: 720000, image: `${D}/laptops/new-dell-xps-13-9300-laptop/thumbnail.webp`, source: 'CHINA', rating: 4.8, reviewCount: 270 },
      { name: 'iPad Mini 2021', subtitle: '64GB Starlight', price: 245000, originalPrice: 340000, image: `${D}/tablets/ipad-mini-2021-starlight/thumbnail.webp`, source: 'NIGERIA', rating: 4.8, reviewCount: 460 },
      { name: 'Galaxy Tab S8+', subtitle: 'S-Pen Included', price: 320000, originalPrice: 430000, image: `${D}/tablets/samsung-galaxy-tab-s8-plus-grey/thumbnail.webp`, source: 'CHINA', rating: 4.8, reviewCount: 215 },
      { name: 'Vivo S1 Backup', subtitle: 'OLED Display', price: 82000, originalPrice: 125000, image: `${D}/smartphones/vivo-s1/thumbnail.webp`, source: 'NIGERIA', rating: 4.6, reviewCount: 190 },
      { name: 'Samsung S8 Pro', subtitle: 'Infinity Display', price: 112000, originalPrice: 165000, image: `${D}/smartphones/samsung-galaxy-s8/thumbnail.webp`, source: 'NIGERIA', rating: 4.6, reviewCount: 340 },
      { name: 'Oppo K1 Smart', subtitle: 'In-Display Touch', price: 76000, originalPrice: 115000, image: `${D}/smartphones/oppo-k1/thumbnail.webp`, source: 'CHINA', rating: 4.5, reviewCount: 210 },
      { name: 'Realme X 128GB', subtitle: 'Pop-Up Camera', price: 89000, originalPrice: 138000, image: `${D}/smartphones/realme-x/thumbnail.webp`, source: 'CHINA', rating: 4.6, reviewCount: 255 },
    ],
  },
  {
    category: 'Health & Wellness',
    categorySlug: 'health-wellness',
    items: [
      { name: 'Vaseline Men Lotion', subtitle: 'Face & Body Care', price: 4800, originalPrice: 9200, image: `${D}/skin-care/vaseline-men-body-and-face-lotion/thumbnail.webp`, source: 'NIGERIA', rating: 4.7, reviewCount: 490, isBestSeller: true },
      { name: 'Shea Moisture Wash', subtitle: 'Deep Hydration', price: 6200, originalPrice: 11800, image: `${D}/skin-care/olay-ultra-moisture-shea-butter-body-wash/thumbnail.webp`, source: 'NIGERIA', rating: 4.8, reviewCount: 380 },
      { name: 'Botanical Hand Soap', subtitle: 'Sensitive Skin', price: 4200, originalPrice: 8200, image: `${D}/skin-care/attitude-super-leaves-hand-soap/thumbnail.webp`, source: 'NIGERIA', rating: 4.6, reviewCount: 295 },
      { name: 'Party Eyewear', subtitle: 'Blue-Light Lens', price: 4900, originalPrice: 9800, image: `${D}/sunglasses/party-glasses/thumbnail.webp`, source: 'CHINA', rating: 4.5, reviewCount: 185 },
      { name: 'Classic Shades', subtitle: 'Anti-Glare Frame', price: 5400, originalPrice: 11000, image: `${D}/sunglasses/classic-sun-glasses/thumbnail.webp`, source: 'NIGERIA', rating: 4.7, reviewCount: 340, isFlashDeal: true },
      { name: 'Green & Black Glass', subtitle: 'Polarized UV', price: 5900, originalPrice: 12000, image: `${D}/sunglasses/green-and-black-glasses/thumbnail.webp`, source: 'CHINA', rating: 4.6, reviewCount: 215 },
      { name: 'Insulated Drink Cup', subtitle: 'Black Aluminium', price: 4500, originalPrice: 8800, image: `${D}/kitchen-accessories/black-aluminium-cup/thumbnail.webp`, source: 'NIGERIA', rating: 4.7, reviewCount: 270 },
      { name: 'Meal Prep Lunch Box', subtitle: 'Leakproof Seal', price: 5200, originalPrice: 10500, image: `${D}/kitchen-accessories/lunch-box/thumbnail.webp`, source: 'CHINA', rating: 4.8, reviewCount: 410 },
      { name: 'Dior J’adore Mist', subtitle: 'Body Fragrance', price: 28900, originalPrice: 48000, image: `${D}/fragrances/dior-j'adore/thumbnail.webp`, source: 'CHINA', rating: 4.8, reviewCount: 310 },
      { name: 'Photo Frame Tree', subtitle: 'Home Wellness Art', price: 8900, originalPrice: 17000, image: `${D}/home-decoration/family-tree-photo-frame/thumbnail.webp`, source: 'NIGERIA', rating: 4.6, reviewCount: 195 },
      { name: 'Decor Swing', subtitle: 'Desk Relaxation', price: 6800, originalPrice: 13500, image: `${D}/home-decoration/decoration-swing/thumbnail.webp`, source: 'CHINA', rating: 4.5, reviewCount: 160 },
      { name: 'Water Glass Set', subtitle: 'Crystal Clear', price: 4900, originalPrice: 9500, image: `${D}/kitchen-accessories/glass/thumbnail.webp`, source: 'NIGERIA', rating: 4.6, reviewCount: 230 },
    ],
  },
  {
    category: 'Kitchen Tools',
    categorySlug: 'tools-hardware',
    items: [
      { name: 'Chef Steel Knife', subtitle: 'Ergonomic Handle', price: 6900, originalPrice: 13500, image: `${D}/kitchen-accessories/knife/thumbnail.webp`, source: 'NIGERIA', rating: 4.8, reviewCount: 440, isBestSeller: true },
      { name: 'Non-Stick Fry Pan', subtitle: 'Even Heat Base', price: 12900, originalPrice: 24500, image: `${D}/kitchen-accessories/pan/thumbnail.webp`, source: 'NIGERIA', rating: 4.7, reviewCount: 380, isFlashDeal: true },
      { name: 'Wood Chopping Board', subtitle: 'Thick Bamboo', price: 5400, originalPrice: 10800, image: `${D}/kitchen-accessories/chopping-board/thumbnail.webp`, source: 'NIGERIA', rating: 4.7, reviewCount: 510 },
      { name: 'Spice Rack Organizer', subtitle: 'Rotating Jar Stand', price: 9800, originalPrice: 19000, image: `${D}/kitchen-accessories/spice-rack/thumbnail.webp`, source: 'CHINA', rating: 4.6, reviewCount: 295 },
      { name: 'Bamboo Spatula', subtitle: 'Heat Safe Turner', price: 2400, originalPrice: 4800, image: `${D}/kitchen-accessories/bamboo-spatula/thumbnail.webp`, source: 'NIGERIA', rating: 4.6, reviewCount: 230 },
      { name: 'Steel Balloon Whisk', subtitle: 'Soft Grip Handle', price: 2900, originalPrice: 5800, image: `${D}/kitchen-accessories/black-whisk/thumbnail.webp`, source: 'NIGERIA', rating: 4.5, reviewCount: 190 },
      { name: 'Fine Mesh Strainer', subtitle: 'Rust-Free Sieve', price: 3200, originalPrice: 6400, image: `${D}/kitchen-accessories/fine-mesh-strainer/thumbnail.webp`, source: 'CHINA', rating: 4.6, reviewCount: 245 },
      { name: 'Citrus Squeezer', subtitle: 'Manual Press', price: 2600, originalPrice: 5200, image: `${D}/kitchen-accessories/citrus-squeezer-yellow/thumbnail.webp`, source: 'NIGERIA', rating: 4.7, reviewCount: 310 },
      { name: 'Mug Tree Stand', subtitle: '6-Hook Wooden', price: 4800, originalPrice: 9500, image: `${D}/kitchen-accessories/mug-tree-stand/thumbnail.webp`, source: 'CHINA', rating: 4.5, reviewCount: 165 },
      { name: 'Box Grater Black', subtitle: '4-Sided Steel', price: 3400, originalPrice: 6800, image: `${D}/kitchen-accessories/grater-black/thumbnail.webp`, source: 'NIGERIA', rating: 4.6, reviewCount: 220 },
      { name: 'Red Serving Tongs', subtitle: 'Silicone Tip', price: 2200, originalPrice: 4500, image: `${D}/kitchen-accessories/red-tongs/thumbnail.webp`, source: 'NIGERIA', rating: 4.5, reviewCount: 185 },
      { name: 'Wooden Rolling Pin', subtitle: 'Smooth Pastry', price: 3900, originalPrice: 7600, image: `${D}/kitchen-accessories/wooden-rolling-pin/thumbnail.webp`, source: 'NIGERIA', rating: 4.7, reviewCount: 270 },
    ],
  },
]

let nextIndex = featuredProducts.length + 1

const additionalProducts: MockProduct[] = catalogSeedGroups.flatMap((group) =>
  group.items.map((item) => {
    const id = `PRD-${String(nextIndex++).padStart(3, '0')}`
    const subtitle = item.subtitle.trim()
    return {
      id,
      name: item.name,
      subtitle,
      slug: `${slugify(item.name)}-${id.toLowerCase()}`,
      price: item.price,
      originalPrice: item.originalPrice,
      currency: 'NGN' as const,
      image: item.image,
      category: group.category,
      categorySlug: group.categorySlug,
      source: item.source,
      deliveryEstimate: item.source === 'NIGERIA' ? '1–4 days' : '7–21 days',
      rating: item.rating,
      reviewCount: item.reviewCount,
      discount: calcDiscount(item.price, item.originalPrice),
      stock: 15 + ((nextIndex * 7) % 85),
      isFeatured: false,
      isFlashDeal: Boolean(item.isFlashDeal),
      isPopular: Boolean(item.isPopular),
      isBestSeller: Boolean(item.isBestSeller),
      isNewArrival: Boolean(item.isNewArrival),
    }
  })
)

const KNOWN_BRAND_KEYWORDS: Array<{ brand: string; keywords: string[] }> = [
  { brand: 'Apple', keywords: ['apple', 'iphone', 'ipad', 'macbook', 'airpods', 'magsafe', 'airpower', 'homepod'] },
  { brand: 'Samsung', keywords: ['samsung', 'galaxy'] },
  { brand: 'Beats', keywords: ['beats'] },
  { brand: 'Amazon', keywords: ['amazon', 'echo'] },
  { brand: 'Dell', keywords: ['dell', 'xps'] },
  { brand: 'Rolex', keywords: ['rolex'] },
  { brand: 'Dior', keywords: ['dior'] },
  { brand: 'Chanel', keywords: ['chanel'] },
  { brand: 'Gucci', keywords: ['gucci'] },
  { brand: 'Calvin Klein', keywords: ['calvin klein'] },
  { brand: 'Nike', keywords: ['nike', 'jordan'] },
  { brand: 'Adidas', keywords: ['adidas'] },
  { brand: 'Puma', keywords: ['puma'] },
  { brand: 'Lenovo', keywords: ['lenovo'] },
  { brand: 'Asus', keywords: ['asus'] },
  { brand: 'Huawei', keywords: ['huawei'] },
  { brand: 'Oppo', keywords: ['oppo'] },
  { brand: 'Realme', keywords: ['realme'] },
  { brand: 'Vivo', keywords: ['vivo'] },
]

const DEFAULT_BRAND_BY_CATEGORY: Record<string, string> = {
  electronics: 'ShopEase Tech',
  'phones-accessories': 'Anker',
  'fashion-clothing': 'ShopEase Select',
  'home-living': 'HomePro',
  'beauty-personal-care': 'GlowEssence',
  'sports-outdoors': 'ActiveGear',
  'toys-games': 'PlayMax',
  'health-wellness': 'VitaCare',
  'tools-hardware': 'ProBuild',
}

const SUBCATEGORY_RULES: Record<string, Array<{ label: string; keywords: string[] }>> = {
  'phones-accessories': [
    { label: 'Smartphones', keywords: ['iphone', 'samsung', 'oppo', 'realme', 'vivo', 'smartphone'] },
    { label: 'Power Banks', keywords: ['battery', 'power bank', 'magsafe'] },
    { label: 'Chargers & Adapters', keywords: ['charger', 'adapter', 'airpower'] },
    { label: 'Selfie & Mounts', keywords: ['selfie', 'monopod', 'tripod', 'stand'] },
    { label: 'Cases & Covers', keywords: ['case', 'cover'] },
  ],
  electronics: [
    { label: 'Wireless Earbuds', keywords: ['earbud', 'airpods'] },
    { label: 'Headphones', keywords: ['headset', 'headphone', 'max', 'beats'] },
    { label: 'Smart Watches', keywords: ['watch', 'tracker'] },
    { label: 'Speakers & Audio', keywords: ['speaker', 'echo', 'homepod', 'audio'] },
    { label: 'Laptops & Tablets', keywords: ['macbook', 'laptop', 'ipad', 'tab', 'tablet', 'dell'] },
  ],
  'fashion-clothing': [
    { label: 'Sneakers & Shoes', keywords: ['sneaker', 'jordan', 'puma', 'shoe', 'slipper', 'heel'] },
    { label: 'Bags & Backpacks', keywords: ['backpack', 'handbag', 'tote', 'bag'] },
    { label: 'Watches', keywords: ['watch'] },
    { label: 'Shirts & Tops', keywords: ['shirt', 'top', 'dress'] },
    { label: 'Sunglasses', keywords: ['glass', 'sunglass'] },
  ],
  'home-living': [
    { label: 'Kitchen Appliances', keywords: ['blender', 'fryer', 'kettle', 'microwave', 'toaster', 'juicer'] },
    { label: 'Furniture', keywords: ['sofa', 'chair', 'table', 'bed', 'lamp'] },
    { label: 'Home Decor', keywords: ['frame', 'decor', 'vase', 'swing', 'plant'] },
  ],
  'beauty-personal-care': [
    { label: 'Fragrances', keywords: ['dior', 'chanel', 'gucci', 'calvin', 'perfume', 'mist', 'scent'] },
    { label: 'Makeup', keywords: ['lipstick', 'eyeshadow', 'mascara', 'powder', 'palette'] },
    { label: 'Skincare & Grooming', keywords: ['trimmer', 'serum', 'cream', 'lotion', 'cleanser', 'soap'] },
  ],
  'sports-outdoors': [
    { label: 'Team Sports', keywords: ['ball', 'football', 'basketball', 'cricket', 'bat', 'tennis'] },
    { label: 'Fitness & Gear', keywords: ['gym', 'yoga', 'bottle', 'golf', 'mat'] },
  ],
  'toys-games': [
    { label: 'Kids & Toys', keywords: ['toy', 'game', 'doll', 'puzzle', 'car'] },
    { label: 'Outdoor Fun', keywords: ['ball', 'swing', 'scooter'] },
  ],
  'health-wellness': [
    { label: 'Hydration & Prep', keywords: ['cup', 'lunch', 'glass', 'bottle'] },
    { label: 'Relaxation & Care', keywords: ['mist', 'swing', 'frame', 'wellness'] },
  ],
  'tools-hardware': [
    { label: 'Knives & Prep', keywords: ['knife', 'board', 'grater', 'strainer', 'squeezer', 'pin'] },
    { label: 'Cookware & Utensils', keywords: ['pan', 'spatula', 'whisk', 'tongs', 'spice', 'mug'] },
  ],
}

function resolveBrand(product: MockProduct): string {
  if (product.brand) return product.brand
  const haystack = `${product.name} ${product.subtitle}`.toLowerCase()
  const match = KNOWN_BRAND_KEYWORDS.find((entry) =>
    entry.keywords.some((kw) => haystack.includes(kw))
  )
  return match?.brand ?? DEFAULT_BRAND_BY_CATEGORY[product.categorySlug] ?? 'ShopEase'
}

function resolveSubcategory(product: MockProduct): string {
  if (product.subcategory) return product.subcategory
  const rules = SUBCATEGORY_RULES[product.categorySlug] ?? []
  const haystack = `${product.name} ${product.subtitle}`.toLowerCase()
  const match = rules.find((rule) =>
    rule.keywords.some((kw) => haystack.includes(kw))
  )
  return match?.label ?? product.category
}

const COLOR_PALETTE_POOL = [
  'Black',
  'White',
  'Silver',
  'Gold',
  'Blue',
  'Navy',
  'Red',
  'Green',
  'Beige',
  'Brown',
  'Pink',
  'Orange',
] as const

const COLOR_KEYWORDS: Array<{ color: string; keywords: string[] }> = [
  { color: 'Black', keywords: ['black', 'obsidian', 'space gray', 'midnight', 'matte'] },
  { color: 'White', keywords: ['white', 'pearl', 'ivory', 'cream'] },
  { color: 'Gold', keywords: ['gold', 'golden', 'rose gold', 'champagne'] },
  { color: 'Silver', keywords: ['silver', 'steel', 'aluminum', 'chrome', 'grey', 'gray'] },
  { color: 'Blue', keywords: ['blue', 'sky', 'cyan', 'aqua'] },
  { color: 'Navy', keywords: ['navy', 'cobalt', 'indigo'] },
  { color: 'Red', keywords: ['red', 'crimson', 'maroon', 'burgundy'] },
  { color: 'Green', keywords: ['green', 'olive', 'mint', 'sage'] },
  { color: 'Beige', keywords: ['beige', 'nude', 'sand', 'tan', 'khaki'] },
  { color: 'Brown', keywords: ['brown', 'leather', 'wood', 'walnut', 'espresso'] },
  { color: 'Pink', keywords: ['pink', 'blush', 'rose'] },
  { color: 'Orange', keywords: ['orange', 'amber', 'coral'] },
]

function resolveColors(product: MockProduct, idx: number): string[] {
  if (product.colors && product.colors.length > 0) return product.colors
  const haystack = `${product.name} ${product.subtitle}`.toLowerCase()
  const matched = COLOR_KEYWORDS.filter((entry) =>
    entry.keywords.some((kw) => haystack.includes(kw))
  ).map((entry) => entry.color)

  const primary = matched[0] ?? COLOR_PALETTE_POOL[idx % COLOR_PALETTE_POOL.length]
  const secondary = COLOR_PALETTE_POOL[(idx * 3 + 1) % COLOR_PALETTE_POOL.length]
  const tertiary = COLOR_PALETTE_POOL[(idx * 5 + 2) % COLOR_PALETTE_POOL.length]

  return Array.from(new Set([...matched, primary, ...(idx % 2 === 0 ? [secondary] : [secondary, tertiary])])).slice(0, 3)
}

function resolveSizes(product: MockProduct, idx: number): string[] | undefined {
  if (product.sizes && product.sizes.length > 0) return product.sizes
  if (product.categorySlug !== 'fashion-clothing') return undefined
  const haystack = `${product.name} ${product.subtitle}`.toLowerCase()
  if (
    haystack.includes('sneaker') ||
    haystack.includes('jordan') ||
    haystack.includes('puma') ||
    haystack.includes('shoe') ||
    haystack.includes('slipper') ||
    haystack.includes('heel')
  ) {
    return idx % 2 === 0 ? ['38', '39', '40', '41', '42', '43'] : ['40', '41', '42', '43', '44']
  }
  if (
    haystack.includes('shirt') ||
    haystack.includes('top') ||
    haystack.includes('dress') ||
    haystack.includes('hoodie')
  ) {
    return ['S', 'M', 'L', 'XL', 'XXL']
  }
  return undefined
}

function enrichProduct(product: MockProduct, idx: number): MockProduct {
  const status: ProductStatus =
    product.stock <= 0 ? 'Out of Stock' : idx % 13 === 0 ? 'Draft' : 'Published'
  const hasDiscount =
    product.isFlashDeal || product.isBestSeller || idx % 3 === 0
  return {
    ...product,
    originalPrice: hasDiscount ? product.originalPrice : product.price,
    discount: hasDiscount ? product.discount : 0,
    brand: resolveBrand(product),
    subcategory: resolveSubcategory(product),
    colors: resolveColors(product, idx),
    sizes: resolveSizes(product, idx),
    status: product.status ?? status,
  }
}

export const mockProducts: readonly MockProduct[] = [
  ...featuredProducts,
  ...additionalProducts,
].map(enrichProduct)
