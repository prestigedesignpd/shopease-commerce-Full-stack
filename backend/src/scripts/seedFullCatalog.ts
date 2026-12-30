import path from 'path'
import dotenv from 'dotenv'
import { createClient } from '@supabase/supabase-js'
import { mockProducts, type MockProduct } from '../../../frontend/src/data/mock/products.mock'

dotenv.config({ path: path.resolve(__dirname, '../../.env') })

const supabaseUrl = process.env.SUPABASE_URL
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !serviceRoleKey) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in backend/.env')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false },
})

const COLOR_HEX_MAP: Record<string, string> = {
  Black: '#18181b',
  White: '#f4f4f5',
  Silver: '#d4d4d8',
  Gold: '#d97706',
  Blue: '#2563eb',
  Navy: '#1e3a8a',
  Red: '#dc2626',
  Green: '#16a34a',
  Beige: '#d6c5a3',
  Brown: '#78350f',
  Pink: '#ec4899',
  Orange: '#f97316',
  Grey: '#64748b',
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

function buildDescription(p: MockProduct): string {
  const originText =
    p.source === 'NIGERIA'
      ? 'Stocked locally at our Lagos hub for fast nationwide delivery.'
      : 'Sourced directly from verified suppliers in China and shipped via tracked consolidated cargo.'
  return `${p.name} — ${p.subtitle}. ${originText} Estimated delivery: ${p.deliveryEstimate}.`
}

function buildVariants(p: MockProduct) {
  const colors = p.colors && p.colors.length > 0 ? p.colors.slice(0, 2) : ['Standard']
  const sizes = p.sizes && p.sizes.length > 0 ? p.sizes.slice(0, 3) : []
  const perVariantStock = Math.max(5, Math.floor(p.stock / Math.max(1, colors.length + sizes.length)))

  if (sizes.length > 0) {
    return sizes.map((size, idx) => {
      const color = colors[idx % colors.length]
      return {
        sku: `${p.id}-${slugify(size).toUpperCase()}-${slugify(color).slice(0, 3).toUpperCase()}`,
        label: color === 'Standard' ? size : `${color} / ${size}`,
        color: color === 'Standard' ? null : color,
        colorHex: COLOR_HEX_MAP[color] ?? null,
        size,
        priceKobo: p.price * 100,
        stock: perVariantStock,
      }
    })
  }

  return colors.map((color) => ({
    sku: `${p.id}-${slugify(color).slice(0, 3).toUpperCase()}`,
    label: color,
    color: color === 'Standard' ? null : color,
    colorHex: COLOR_HEX_MAP[color] ?? null,
    size: null,
    priceKobo: p.price * 100,
    stock: perVariantStock,
  }))
}

async function run() {
  console.log(`Loading ${mockProducts.length} products into Supabase...`)

  const [{ data: categories }, { data: existingBrands }, { data: warehouses }] = await Promise.all([
    supabase.from('categories').select('id, slug'),
    supabase.from('brands').select('id, slug'),
    supabase.from('warehouses').select('id, code'),
  ])

  const catMap = new Map((categories ?? []).map((c) => [String(c.slug), String(c.id)]))
  const brandMap = new Map((existingBrands ?? []).map((b) => [String(b.slug), String(b.id)]))
  const whMap = new Map((warehouses ?? []).map((w) => [String(w.code), String(w.id)]))

  const lagosWh = whMap.get('NG-LOS-01')
  const guangzhouWh = whMap.get('CN-CAN-01')

  // Ensure all referenced brands exist
  const uniqueBrands = Array.from(
    new Set(mockProducts.map((p) => p.brand?.trim()).filter((b): b is string => Boolean(b)))
  )
  const missingBrands = uniqueBrands
    .map((name) => ({ name, slug: slugify(name) }))
    .filter((b) => b.slug.length > 0 && !brandMap.has(b.slug))

  if (missingBrands.length > 0) {
    const { data: insertedBrands, error: brandErr } = await supabase
      .from('brands')
      .upsert(missingBrands, { onConflict: 'slug' })
      .select('id, slug')
    if (brandErr) {
      console.warn('Warning inserting brands:', brandErr.message)
    } else {
      for (const b of insertedBrands ?? []) {
        brandMap.set(String(b.slug), String(b.id))
      }
      console.log(`  [ok] Added ${insertedBrands?.length ?? 0} missing brands`)
    }
  }

  // Fetch existing slugs & SKUs for fast idempotency check
  const { data: existingProducts } = await supabase.from('products').select('slug, sku')
  const existingSlugs = new Set((existingProducts ?? []).map((p) => String(p.slug)))
  const existingSkus = new Set((existingProducts ?? []).map((p) => String(p.sku)))

  let added = 0
  let skipped = 0
  let failed = 0

  for (const p of mockProducts) {
    const sku = `SE-${p.id}`
    if (existingSlugs.has(p.slug) || existingSkus.has(sku)) {
      skipped += 1
      continue
    }

    const categoryId = catMap.get(p.categorySlug)
    if (!categoryId) {
      console.warn(`  [warn] Skipping ${p.id} (${p.name}): missing category ${p.categorySlug}`)
      failed += 1
      continue
    }

    const brandSlug = p.brand ? slugify(p.brand) : ''
    const brandId = brandMap.get(brandSlug) ?? null

    const { data: inserted, error: prodErr } = await supabase
      .from('products')
      .insert({
        sku,
        name: p.name,
        subtitle: p.subtitle,
        slug: p.slug,
        description: buildDescription(p),
        category_id: categoryId,
        brand_id: brandId,
        source: p.source,
        status: 'published',
        currency: 'NGN',
        price_kobo: Math.round(p.price * 100),
        original_price_kobo:
          p.originalPrice > p.price ? Math.round(p.originalPrice * 100) : null,
        weight_grams: p.categorySlug === 'home-living' ? 1800 : 350,
        delivery_estimate: p.deliveryEstimate,
        is_featured: Boolean(p.isFeatured),
        is_flash_deal: Boolean(p.isFlashDeal),
        is_popular: Boolean(p.isPopular),
        is_best_seller: Boolean(p.isBestSeller),
        is_new_arrival: Boolean(p.isNewArrival),
        rating_avg: 0,
        review_count: 0,
      })
      .select('id')
      .single()

    if (prodErr || !inserted) {
      console.error(`  [error] ${p.id} (${p.name}):`, prodErr?.message)
      failed += 1
      continue
    }

    await supabase.from('product_images').insert({
      product_id: inserted.id,
      url: p.image,
      cloudinary_public_id: null,
      alt_text: p.name,
      is_primary: true,
      sort_order: 0,
    })

    const targetWh = p.source === 'NIGERIA' ? lagosWh : guangzhouWh
    const variants = buildVariants(p)
    for (const v of variants) {
      const { data: variant, error: vErr } = await supabase
        .from('product_variants')
        .insert({
          product_id: inserted.id,
          sku: `SE-${v.sku}`,
          label: v.label,
          color: v.color,
          color_hex: v.colorHex,
          size: v.size,
          price_kobo: v.priceKobo,
          is_active: true,
        })
        .select('id')
        .single()

      if (vErr) {
        console.warn(`    [warn] Variant ${v.sku}:`, vErr.message)
        continue
      }

      if (targetWh && variant) {
        await supabase.from('inventory').insert({
          product_id: inserted.id,
          variant_id: variant.id,
          warehouse_id: targetWh,
          on_hand: v.stock,
          reserved: 0,
          reorder_level: 10,
        })
      }
    }

    existingSlugs.add(p.slug)
    existingSkus.add(sku)
    added += 1
  }

  console.log(`\nFull catalog seed complete: ${added} added, ${skipped} skipped, ${failed} failed.`)
}

run().catch((err) => {
  console.error('Full catalog seed failed:', err)
  process.exit(1)
})
