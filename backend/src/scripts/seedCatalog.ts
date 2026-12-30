import path from 'path'
import dotenv from 'dotenv'
import { v2 as cloudinary } from 'cloudinary'
import { createClient } from '@supabase/supabase-js'

dotenv.config()

const supabaseUrl = process.env.SUPABASE_URL
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !serviceRoleKey) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in backend/.env')
  process.exit(1)
}

const isCloudinaryReady = Boolean(
  process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
)

if (isCloudinaryReady) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  })
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false },
})

const FRONTEND_IMAGES = path.resolve(__dirname, '../../../frontend/src/assets/images')

async function uploadLocalImage(
  relPath: string,
  folder: string,
  publicId: string
): Promise<{ url: string; publicId: string | null }> {
  const fullPath = path.join(FRONTEND_IMAGES, relPath)
  if (!isCloudinaryReady) {
    return { url: `https://placehold.co/800x800/f4f4f5/18181b?text=${encodeURIComponent(publicId)}`, publicId: null }
  }
  const res = await cloudinary.uploader.upload(fullPath, {
    folder,
    public_id: publicId,
    overwrite: false,
    resource_type: 'image',
  })
  return { url: res.secure_url, publicId: res.public_id }
}

interface SeedProductSpec {
  sku: string
  name: string
  subtitle: string
  slug: string
  description: string
  categorySlug: string
  brandSlug: string
  source: 'CHINA' | 'NIGERIA'
  priceNaira: number
  originalPriceNaira: number
  weightGrams: number
  deliveryEstimate: string
  imagePath: string
  imageKey: string
  flags: {
    featured?: boolean
    flashDeal?: boolean
    popular?: boolean
    bestSeller?: boolean
    newArrival?: boolean
  }
  variants: Array<{
    sku: string
    label: string
    color?: string
    colorHex?: string
    size?: string
    priceNaira: number
    stock: number
  }>
}

const SEED_PRODUCTS: SeedProductSpec[] = [
  {
    sku: 'SE-AUD-001',
    name: 'Wireless Earbuds Pro (Bluetooth 5.3)',
    subtitle: 'ANC · 32h Battery · Fast Charge',
    slug: 'wireless-earbuds-pro-bt53',
    description:
      'Active noise-cancelling wireless earbuds with Bluetooth 5.3 stability, crystal-clear dual-mic calls, and a compact USB-C charging case built for daily commutes.',
    categorySlug: 'phones-accessories',
    brandSlug: 'beats',
    source: 'NIGERIA',
    priceNaira: 12999,
    originalPriceNaira: 22500,
    weightGrams: 180,
    deliveryEstimate: '1–3 days (Lagos Hub)',
    imagePath: 'products/gadgets/wireless-earbuds-black.jpg',
    imageKey: 'wireless-earbuds-black',
    flags: { featured: true, flashDeal: true, bestSeller: true, popular: true },
    variants: [
      { sku: 'SE-AUD-001-BLK', label: 'Matte Black', color: 'Black', colorHex: '#18181b', priceNaira: 12999, stock: 65 },
      { sku: 'SE-AUD-001-WHT', label: 'Pearl White', color: 'White', colorHex: '#f4f4f5', priceNaira: 12999, stock: 42 },
    ],
  },
  {
    sku: 'SE-ELC-002',
    name: 'Series 9 Smart Watch (AMOLED)',
    subtitle: 'Heart Rate · Calls · IP68 Waterproof',
    slug: 'series-9-smart-watch-amoled',
    description:
      'Full-touch AMOLED smartwatch with Bluetooth calling, sleep and heart-rate tracking, multi-sport modes, and up to 7 days of battery life.',
    categorySlug: 'electronics',
    brandSlug: 'apple',
    source: 'CHINA',
    priceNaira: 24500,
    originalPriceNaira: 39000,
    weightGrams: 220,
    deliveryEstimate: '7–14 days (Air Cargo)',
    imagePath: 'products/electronics/smart-watch-black.jpg',
    imageKey: 'smart-watch-black',
    flags: { featured: true, flashDeal: true, popular: true, newArrival: true },
    variants: [
      { sku: 'SE-ELC-002-BLK-45', label: 'Obsidian Black / 45mm', color: 'Black', colorHex: '#111827', size: '45mm', priceNaira: 24500, stock: 38 },
      { sku: 'SE-ELC-002-SLV-41', label: 'Titanium Silver / 41mm', color: 'Silver', colorHex: '#d4d4d8', size: '41mm', priceNaira: 23500, stock: 24 },
    ],
  },
  {
    sku: 'SE-BEA-003',
    name: 'Rechargeable Precision Hair Trimmer',
    subtitle: 'Zero-Gap Blade · USB-C · Cordless',
    slug: 'rechargeable-precision-hair-trimmer',
    description:
      'Heavy-duty cordless grooming trimmer engineered with self-sharpening stainless blades, low-noise motor, and 3 guide combs for home or salon use.',
    categorySlug: 'beauty-personal-care',
    brandSlug: 'shopease-select',
    source: 'NIGERIA',
    priceNaira: 9800,
    originalPriceNaira: 15500,
    weightGrams: 310,
    deliveryEstimate: '1–3 days (Lagos Hub)',
    imagePath: 'products/beauty/hair-trimmer-rechargeable.jpg',
    imageKey: 'hair-trimmer-rechargeable',
    flags: { bestSeller: true, popular: true },
    variants: [
      { sku: 'SE-BEA-003-GLD', label: 'Brushed Gold', color: 'Gold', colorHex: '#d97706', priceNaira: 9800, stock: 50 },
      { sku: 'SE-BEA-003-BLK', label: 'Stealth Black', color: 'Black', colorHex: '#18181b', priceNaira: 9800, stock: 35 },
    ],
  },
  {
    sku: 'SE-FSH-004',
    name: 'Water-Resistant Travel & Laptop Backpack',
    subtitle: '17" Laptop Fit · USB Port · Anti-Theft',
    slug: 'water-resistant-travel-backpack',
    description:
      'Structured commuter and travel backpack with padded 17-inch laptop sleeve, hidden passport pocket, external USB charging port, and breathable shoulder straps.',
    categorySlug: 'fashion-clothing',
    brandSlug: 'nike',
    source: 'CHINA',
    priceNaira: 18500,
    originalPriceNaira: 28000,
    weightGrams: 760,
    deliveryEstimate: '10–18 days (Consolidated)',
    imagePath: 'products/fashion/travel-backpack-black.jpg',
    imageKey: 'travel-backpack-black',
    flags: { featured: true, newArrival: true, popular: true },
    variants: [
      { sku: 'SE-FSH-004-BLK', label: 'Charcoal Black', color: 'Black', colorHex: '#18181b', priceNaira: 18500, stock: 44 },
      { sku: 'SE-FSH-004-GRY', label: 'Slate Grey', color: 'Grey', colorHex: '#64748b', priceNaira: 18500, stock: 28 },
    ],
  },
  {
    sku: 'SE-ACC-005',
    name: 'MagSafe Shockproof Armor Phone Case',
    subtitle: 'Military Drop Protection · Raised Bezel',
    slug: 'magsafe-shockproof-phone-case',
    description:
      'Slim yet rugged shockproof case with reinforced corner airbags, anti-yellowing matte backplate, and strong magnetic ring alignment.',
    categorySlug: 'phones-accessories',
    brandSlug: 'samsung',
    source: 'NIGERIA',
    priceNaira: 4500,
    originalPriceNaira: 8500,
    weightGrams: 65,
    deliveryEstimate: '1–2 days (Lagos Hub)',
    imagePath: 'products/phone-accessories/phone-case-shockproof.jpg',
    imageKey: 'phone-case-shockproof',
    flags: { flashDeal: true, bestSeller: true },
    variants: [
      { sku: 'SE-ACC-005-BLK', label: 'Black', color: 'Black', colorHex: '#18181b', priceNaira: 4500, stock: 120 },
      { sku: 'SE-ACC-005-NVY', label: 'Navy Blue', color: 'Navy', colorHex: '#1e3a8a', priceNaira: 4500, stock: 90 },
    ],
  },
  {
    sku: 'SE-AUD-006',
    name: 'Studio Bass Wireless Headphones',
    subtitle: '40h Playtime · Foldable · Hi-Fi Audio',
    slug: 'studio-bass-wireless-headphones',
    description:
      'Over-ear wireless headphones tuned for deep punchy bass, plush memory-foam ear cushions, and 40 hours of continuous listening per charge.',
    categorySlug: 'electronics',
    brandSlug: 'beats',
    source: 'CHINA',
    priceNaira: 29900,
    originalPriceNaira: 46000,
    weightGrams: 490,
    deliveryEstimate: '7–14 days (Air Cargo)',
    imagePath: 'promotions/promo-best-sellers-headphones.jpg',
    imageKey: 'studio-bass-headphones',
    flags: { featured: true, bestSeller: true, newArrival: true },
    variants: [
      { sku: 'SE-AUD-006-BLK', label: 'Matte Black', color: 'Black', colorHex: '#18181b', priceNaira: 29900, stock: 30 },
      { sku: 'SE-AUD-006-ORG', label: 'Sunset Orange', color: 'Orange', colorHex: '#f97316', priceNaira: 29900, stock: 18 },
    ],
  },
  {
    sku: 'SE-FSH-007',
    name: 'AeroStride Everyday Running Sneakers',
    subtitle: 'Breathable Mesh · Cushioned Sole',
    slug: 'aerostride-running-sneakers',
    description:
      'Lightweight everyday trainers combining breathable knit uppers, responsive EVA foam midsoles, and high-grip rubber outsoles.',
    categorySlug: 'fashion-clothing',
    brandSlug: 'adidas',
    source: 'CHINA',
    priceNaira: 26500,
    originalPriceNaira: 42000,
    weightGrams: 820,
    deliveryEstimate: '10–18 days (Consolidated)',
    imagePath: 'promotions/promo-new-arrivals-sneakers.jpg',
    imageKey: 'aerostride-sneakers',
    flags: { featured: true, flashDeal: true, newArrival: true },
    variants: [
      { sku: 'SE-FSH-007-41', label: 'EU 41 / Black', color: 'Black', colorHex: '#18181b', size: '41', priceNaira: 26500, stock: 22 },
      { sku: 'SE-FSH-007-42', label: 'EU 42 / Black', color: 'Black', colorHex: '#18181b', size: '42', priceNaira: 26500, stock: 30 },
      { sku: 'SE-FSH-007-43', label: 'EU 43 / White', color: 'White', colorHex: '#f4f4f5', size: '43', priceNaira: 26500, stock: 19 },
    ],
  },
]

const SEED_BANNERS = [
  {
    title: 'Big Savings. Direct From China & Lagos.',
    subtitle: 'Up to 50% off trending electronics, fashion & everyday essentials — pay in Naira.',
    position: 'homepage_slider',
    imagePath: 'banners/hero-gadgets-composition.jpg',
    imageKey: 'hero-gadgets-banner',
    link_url: '/products',
    cta_label: 'Shop Deals',
    sort_order: 1,
  },
  {
    title: 'Best Sellers — Fast Nigeria Delivery',
    subtitle: 'Top-rated wireless audio & accessories stocked locally for 1–3 day delivery.',
    position: 'homepage_slider',
    imagePath: 'promotions/promo-best-sellers-headphones.jpg',
    imageKey: 'promo-best-sellers-banner',
    link_url: '/products?filter=best-sellers',
    cta_label: 'Explore Best Sellers',
    sort_order: 2,
  },
  {
    title: 'Fresh Arrivals — Direct Imports',
    subtitle: 'Discover newly curated sneakers, backpacks & smart wearables every week.',
    position: 'homepage_slider',
    imagePath: 'promotions/promo-new-arrivals-sneakers.jpg',
    imageKey: 'promo-new-arrivals-banner',
    link_url: '/products?filter=new',
    cta_label: 'View New Arrivals',
    sort_order: 3,
  },
  // 3-Column Promo Cards row on Homepage
  {
    title: 'New Arrivals',
    subtitle: 'Discover the latest trends',
    position: 'promo_card',
    imagePath: 'promotions/promo-new-arrivals-sneakers.jpg',
    imageKey: 'promo-card-new-arrivals',
    link_url: '/products?filter=new',
    cta_label: 'Shop Now',
    sort_order: 1,
  },
  {
    title: 'Best Sellers',
    subtitle: 'Shop the most loved products',
    position: 'promo_card',
    imagePath: 'promotions/promo-best-sellers-headphones.jpg',
    imageKey: 'promo-card-best-sellers',
    link_url: '/products?filter=best-sellers',
    cta_label: 'Shop Now',
    sort_order: 2,
  },
  {
    title: "Today's Deals",
    subtitle: 'Up to 60% OFF',
    position: 'promo_card',
    imagePath: 'promotions/promo-todays-deals-cart.jpg',
    imageKey: 'promo-card-todays-deals',
    link_url: '/deals',
    cta_label: 'Shop Now',
    sort_order: 3,
  },
]

const SEED_COUPONS = [
  {
    code: 'WELCOME5',
    description: '5% off your first ShopEase order',
    discount_type: 'percentage',
    discount_value: 5,
    min_order_kobo: 1000000,
    usage_limit: 5000,
    status: 'active',
  },
  {
    code: 'FREESHIP',
    description: 'Free local delivery on orders above ₦25,000',
    discount_type: 'free_shipping',
    discount_value: 0,
    min_order_kobo: 2500000,
    usage_limit: 3000,
    status: 'active',
  },
  {
    code: 'FLASH20',
    description: '₦2,000 instant discount on selected Flash Deals',
    discount_type: 'fixed',
    discount_value: 2000,
    min_order_kobo: 1500000,
    usage_limit: 1000,
    status: 'active',
  },
]

const SEED_FAQS = [
  {
    category: 'Shipping',
    question: 'How long does China-to-Nigeria delivery take?',
    answer: 'Air cargo shipments arrive in 7–14 days after Guangzhou warehouse dispatch. Nigeria-stocked items ship from Lagos in 1–3 business days.',
    tags: ['shipping', 'china', 'delivery'],
    sort_order: 1,
  },
  {
    category: 'Payments',
    question: 'Are prices shown in Nigerian Naira (NGN)?',
    answer: 'Yes. All totals are calculated and verified on our backend in NGN via Paystack (cards, bank transfer, and USSD).',
    tags: ['payments', 'paystack', 'ngn'],
    sort_order: 2,
  },
  {
    category: 'Returns',
    question: 'What is your return policy?',
    answer: 'You can request a return directly from your Order Details page within 7 days of delivery for damaged, defective, or wrong items.',
    tags: ['returns', 'refunds'],
    sort_order: 3,
  },
  {
    category: 'Tracking',
    question: 'How do I track my order?',
    answer: 'Use the Track Order page with your ShopEase order number (e.g. SE...) or tracking number (SF...NG) for real-time milestones.',
    tags: ['tracking', 'orders'],
    sort_order: 4,
  },
]

async function run() {
  console.log(`Starting catalog seed (Cloudinary enabled: ${isCloudinaryReady})...`)

  const [{ data: categories }, { data: brands }, { data: warehouses }] = await Promise.all([
    supabase.from('categories').select('id, slug'),
    supabase.from('brands').select('id, slug'),
    supabase.from('warehouses').select('id, code'),
  ])

  const catMap = new Map((categories ?? []).map((c) => [String(c.slug), String(c.id)]))
  const brandMap = new Map((brands ?? []).map((b) => [String(b.slug), String(b.id)]))
  const whMap = new Map((warehouses ?? []).map((w) => [String(w.code), String(w.id)]))

  const lagosWh = whMap.get('NG-LOS-01')
  const guangzhouWh = whMap.get('CN-CAN-01')

  // 1. Seed Products + Variants + Images + Inventory
  let productsSeeded = 0
  for (const spec of SEED_PRODUCTS) {
    const categoryId = catMap.get(spec.categorySlug)
    if (!categoryId) {
      console.warn(`Skipping ${spec.sku}: missing category ${spec.categorySlug}`)
      continue
    }
    const brandId = brandMap.get(spec.brandSlug) ?? null

    const { data: existing } = await supabase
      .from('products')
      .select('id')
      .eq('slug', spec.slug)
      .maybeSingle()

    if (existing) {
      console.log(`  [skip] Product already exists: ${spec.slug}`)
      continue
    }

    const uploaded = await uploadLocalImage(spec.imagePath, 'shopease/products', spec.imageKey)

    const { data: product, error: prodErr } = await supabase
      .from('products')
      .insert({
        sku: spec.sku,
        name: spec.name,
        subtitle: spec.subtitle,
        slug: spec.slug,
        description: spec.description,
        category_id: categoryId,
        brand_id: brandId,
        source: spec.source,
        status: 'published',
        currency: 'NGN',
        price_kobo: spec.priceNaira * 100,
        original_price_kobo: spec.originalPriceNaira * 100,
        weight_grams: spec.weightGrams,
        delivery_estimate: spec.deliveryEstimate,
        is_featured: Boolean(spec.flags.featured),
        is_flash_deal: Boolean(spec.flags.flashDeal),
        is_popular: Boolean(spec.flags.popular),
        is_best_seller: Boolean(spec.flags.bestSeller),
        is_new_arrival: Boolean(spec.flags.newArrival),
      })
      .select('id')
      .single()

    if (prodErr || !product) {
      console.error(`  [error] Product ${spec.slug}:`, prodErr?.message)
      continue
    }

    await supabase.from('product_images').insert({
      product_id: product.id,
      url: uploaded.url,
      cloudinary_public_id: uploaded.publicId,
      alt_text: spec.name,
      is_primary: true,
      sort_order: 0,
    })

    const targetWh = spec.source === 'NIGERIA' ? lagosWh : guangzhouWh
    for (const v of spec.variants) {
      const { data: variant } = await supabase
        .from('product_variants')
        .insert({
          product_id: product.id,
          sku: v.sku,
          label: v.label,
          color: v.color ?? null,
          color_hex: v.colorHex ?? null,
          size: v.size ?? null,
          price_kobo: v.priceNaira * 100,
          is_active: true,
        })
        .select('id')
        .single()

      if (targetWh && variant) {
        await supabase.from('inventory').insert({
          product_id: product.id,
          variant_id: variant.id,
          warehouse_id: targetWh,
          on_hand: v.stock,
          reserved: 0,
          reorder_level: 10,
        })
      }
    }

    productsSeeded += 1
    console.log(`  [ok] Seeded product: ${spec.name}`)
  }

  // 2. Seed Hero Banners
  let bannersSeeded = 0
  for (const b of SEED_BANNERS) {
    const { data: existing } = await supabase
      .from('banners')
      .select('id')
      .eq('title', b.title)
      .maybeSingle()

    if (existing) {
      console.log(`  [skip] Banner already exists: ${b.title}`)
      continue
    }

    const uploaded = await uploadLocalImage(b.imagePath, 'shopease/banners', b.imageKey)
    const { error } = await supabase.from('banners').insert({
      title: b.title,
      subtitle: b.subtitle,
      position: b.position,
      image_url: uploaded.url,
      cloudinary_public_id: uploaded.publicId,
      link_url: b.link_url,
      cta_label: b.cta_label,
      status: 'active',
      sort_order: b.sort_order,
    })
    if (error) {
      console.error(`  [error] Banner ${b.title}:`, error.message)
    } else {
      bannersSeeded += 1
      console.log(`  [ok] Seeded banner: ${b.title}`)
    }
  }

  // 3. Seed Coupons
  await supabase.from('coupons').upsert(SEED_COUPONS, { onConflict: 'code', ignoreDuplicates: true })

  // 4. Seed FAQs (only if empty)
  const { count: faqCount } = await supabase
    .from('faqs')
    .select('id', { count: 'exact', head: true })
  if (!faqCount || faqCount === 0) {
    await supabase.from('faqs').insert(SEED_FAQS)
    console.log(`  [ok] Seeded ${SEED_FAQS.length} FAQs`)
  } else {
    console.log(`  [skip] FAQs already present (${faqCount})`)
  }

  console.log(`\nCatalog seed complete: ${productsSeeded} products, ${bannersSeeded} banners added.`)
}

run().catch((err) => {
  console.error('Seed catalog failed:', err)
  process.exit(1)
})
