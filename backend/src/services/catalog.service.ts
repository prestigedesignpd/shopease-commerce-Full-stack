import { getSupabaseClient } from '../config/supabase'
import { AppError } from '../middleware/error.middleware'

interface ProductListQuery {
  q?: string
  category?: string
  brand?: string
  source?: 'CHINA' | 'NIGERIA'
  minPrice?: number
  maxPrice?: number
  flash?: boolean
  bestSeller?: boolean
  newArrival?: boolean
  sort?: 'popular' | 'price-asc' | 'price-desc' | 'rating-desc' | 'newest'
  page?: number
  pageSize?: number
}

export const catalogService = {
  // ---------------- PUBLIC STOREFRONT ----------------

  async listProducts(query: ProductListQuery) {
    const supabase = getSupabaseClient()
    const page = query.page ?? 1
    const pageSize = query.pageSize ?? 24
    const from = (page - 1) * pageSize
    const to = from + pageSize - 1

    let builder = supabase
      .from('products')
      .select(
        '*, category:categories!products_category_id_fkey(id,name,slug), brand:brands(id,name,slug), images:product_images(id,url,color,alt_text,is_primary,sort_order)',
        { count: 'exact' }
      )
      .eq('status', 'published')

    if (query.q) {
      const safe = query.q.replace(/[%_,]/g, '')
      builder = builder.or(`name.ilike.%${safe}%,subtitle.ilike.%${safe}%,sku.ilike.%${safe}%`)
    }
    if (query.source) {
      builder = builder.eq('source', query.source)
    }
    if (query.minPrice !== undefined) {
      builder = builder.gte('price_kobo', query.minPrice)
    }
    if (query.maxPrice !== undefined) {
      builder = builder.lte('price_kobo', query.maxPrice)
    }
    if (query.flash) {
      builder = builder.eq('is_flash_deal', true)
    }
    if (query.bestSeller) {
      builder = builder.eq('is_best_seller', true)
    }
    if (query.newArrival) {
      builder = builder.eq('is_new_arrival', true)
    }
    if (query.category) {
      const { data: cat } = await supabase
        .from('categories')
        .select('id')
        .eq('slug', query.category)
        .maybeSingle()
      if (cat) builder = builder.eq('category_id', cat.id)
    }
    if (query.brand) {
      const { data: brandRow } = await supabase
        .from('brands')
        .select('id')
        .eq('slug', query.brand)
        .maybeSingle()
      if (brandRow) builder = builder.eq('brand_id', brandRow.id)
    }

    switch (query.sort) {
      case 'price-asc':
        builder = builder.order('price_kobo', { ascending: true })
        break
      case 'price-desc':
        builder = builder.order('price_kobo', { ascending: false })
        break
      case 'rating-desc':
        builder = builder.order('rating_avg', { ascending: false })
        break
      case 'newest':
        builder = builder.order('created_at', { ascending: false })
        break
      case 'popular':
      default:
        builder = builder.order('review_count', { ascending: false })
        break
    }

    const { data, error, count } = await builder.range(from, to)
    if (error) {
      throw new AppError(500, 'Failed to fetch products.', 'PRODUCTS_FETCH_FAILED')
    }

    const total = count ?? 0
    return {
      items: data ?? [],
      meta: {
        page,
        pageSize,
        total,
        totalPages: Math.max(1, Math.ceil(total / pageSize)),
      },
    }
  },

  async getProductBySlug(slug: string) {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from('products')
      .select(
        '*, category:categories!products_category_id_fkey(id,name,slug), brand:brands(id,name,slug), images:product_images(id,url,color,alt_text,is_primary,sort_order), variants:product_variants(id,sku,label,color,color_hex,size,price_kobo,is_active)'
      )
      .eq('slug', slug)
      .eq('status', 'published')
      .maybeSingle()

    if (error || !data) {
      throw new AppError(404, 'Product not found.', 'PRODUCT_NOT_FOUND')
    }
    return data
  },

  async getRelatedProducts(slug: string) {
    const supabase = getSupabaseClient()
    const { data: current } = await supabase
      .from('products')
      .select('id, category_id')
      .eq('slug', slug)
      .maybeSingle()

    if (!current) {
      throw new AppError(404, 'Product not found.', 'PRODUCT_NOT_FOUND')
    }

    const { data: related } = await supabase
      .from('products')
      .select('*, images:product_images(url,is_primary,color)')
      .eq('status', 'published')
      .eq('category_id', current.category_id)
      .neq('id', current.id)
      .limit(12)

    return {
      alsoBought: (related ?? []).slice(0, 6),
      similar: (related ?? []).slice(6, 12),
    }
  },

  async listCategories(activeOnly = true) {
    const supabase = getSupabaseClient()
    let builder = supabase
      .from('categories')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('name', { ascending: true })
    if (activeOnly) builder = builder.eq('is_active', true)

    const { data, error } = await builder
    if (error) {
      throw new AppError(500, 'Failed to fetch categories.', 'CATEGORIES_FETCH_FAILED')
    }
    return data ?? []
  },

  async getHomepagePayload() {
    const supabase = getSupabaseClient()
    const [banners, categories, flashDeals, bestSellers, newArrivals] = await Promise.all([
      supabase
        .from('banners')
        .select('*')
        .eq('status', 'active')
        .order('sort_order', { ascending: true }),
      supabase
        .from('categories')
        .select('*')
        .eq('is_active', true)
        .is('parent_id', null)
        .order('sort_order', { ascending: true })
        .limit(9),
      supabase
        .from('products')
        .select('*, images:product_images(url,is_primary,color)')
        .eq('status', 'published')
        .eq('is_flash_deal', true)
        .limit(12),
      supabase
        .from('products')
        .select('*, images:product_images(url,is_primary,color)')
        .eq('status', 'published')
        .eq('is_best_seller', true)
        .limit(12),
      supabase
        .from('products')
        .select('*, images:product_images(url,is_primary,color)')
        .eq('status', 'published')
        .eq('is_new_arrival', true)
        .order('created_at', { ascending: false })
        .limit(12),
    ])

    return {
      banners: banners.data ?? [],
      categories: categories.data ?? [],
      flashDeals: flashDeals.data ?? [],
      bestSellers: bestSellers.data ?? [],
      newArrivals: newArrivals.data ?? [],
    }
  },

  // ---------------- ADMIN CRUD ----------------

  async adminListProducts() {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from('products')
      .select(
        '*, category:categories!products_category_id_fkey(id,name,slug), brand:brands(id,name,slug), images:product_images(id,url,color,is_primary), variants:product_variants(id,sku,label,color,size,price_kobo,is_active)'
      )
      .order('created_at', { ascending: false })

    if (error) {
      throw new AppError(500, 'Failed to list admin products.', 'ADMIN_PRODUCTS_FETCH_FAILED')
    }
    return data ?? []
  },

  async adminCreateProduct(input: Record<string, unknown>) {
    const supabase = getSupabaseClient()
    const images = (input.images as Array<Record<string, unknown>> | undefined) ?? []
    const variants = (input.variants as Array<Record<string, unknown>> | undefined) ?? []

    const { data: product, error } = await supabase
      .from('products')
      .insert({
        sku: input.sku,
        name: input.name,
        subtitle: input.subtitle ?? null,
        slug: input.slug,
        description: input.description ?? null,
        category_id: input.categoryId,
        subcategory_id: input.subcategoryId ?? null,
        brand_id: input.brandId ?? null,
        source: input.source ?? 'CHINA',
        status: input.status ?? 'draft',
        price_kobo: input.priceKobo,
        original_price_kobo: input.originalPriceKobo ?? null,
        weight_grams: input.weightGrams ?? null,
        delivery_estimate: input.deliveryEstimate ?? '7–21 days',
        is_featured: Boolean(input.isFeatured),
        is_flash_deal: Boolean(input.isFlashDeal),
        is_popular: Boolean(input.isPopular),
        is_best_seller: Boolean(input.isBestSeller),
        is_new_arrival: Boolean(input.isNewArrival),
      })
      .select('*')
      .single()

    if (error || !product) {
      throw new AppError(400, error?.message ?? 'Failed to create product.', 'PRODUCT_CREATE_FAILED')
    }

    if (images.length > 0) {
      await supabase.from('product_images').insert(
        images.map((img, idx) => ({
          product_id: product.id,
          url: img.url,
          cloudinary_public_id: img.cloudinaryPublicId ?? null,
          color: img.color ?? null,
          alt_text: img.altText ?? null,
          is_primary: Boolean(img.isPrimary ?? idx === 0),
          sort_order: typeof img.sortOrder === 'number' ? img.sortOrder : idx,
        }))
      )
    }

    if (variants.length > 0) {
      await supabase.from('product_variants').insert(
        variants.map((v) => ({
          product_id: product.id,
          sku: v.sku,
          label: v.label,
          color: v.color ?? null,
          color_hex: v.colorHex ?? null,
          size: v.size ?? null,
          price_kobo: v.priceKobo,
          is_active: v.isActive !== false,
        }))
      )
    }

    return product
  },

  async adminUpdateProduct(id: string, patch: Record<string, unknown>) {
    const supabase = getSupabaseClient()
    const payload: Record<string, unknown> = {}
    const map: Record<string, string> = {
      sku: 'sku',
      name: 'name',
      subtitle: 'subtitle',
      slug: 'slug',
      description: 'description',
      categoryId: 'category_id',
      subcategoryId: 'subcategory_id',
      brandId: 'brand_id',
      source: 'source',
      status: 'status',
      priceKobo: 'price_kobo',
      originalPriceKobo: 'original_price_kobo',
      weightGrams: 'weight_grams',
      deliveryEstimate: 'delivery_estimate',
      isFeatured: 'is_featured',
      isFlashDeal: 'is_flash_deal',
      isPopular: 'is_popular',
      isBestSeller: 'is_best_seller',
      isNewArrival: 'is_new_arrival',
    }
    for (const [camel, snake] of Object.entries(map)) {
      if (patch[camel] !== undefined) payload[snake] = patch[camel]
    }

    const { data, error } = await supabase
      .from('products')
      .update(payload)
      .eq('id', id)
      .select('*')
      .maybeSingle()

    if (error || !data) {
      throw new AppError(404, 'Product not found or update failed.', 'PRODUCT_UPDATE_FAILED')
    }
    return data
  },

  async adminDeleteProduct(id: string) {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from('products')
      .delete()
      .eq('id', id)
      .select('id')
      .maybeSingle()

    if (error || !data) {
      throw new AppError(404, 'Product not found.', 'PRODUCT_NOT_FOUND')
    }
    return { deletedId: id }
  },

  async adminCreateCategory(input: Record<string, unknown>) {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from('categories')
      .insert({
        name: input.name,
        slug: input.slug,
        parent_id: input.parentId ?? null,
        description: input.description ?? null,
        image_url: input.imageUrl ?? null,
        image_public_id: input.imagePublicId ?? null,
        is_active: input.isActive !== false,
        sort_order: typeof input.sortOrder === 'number' ? input.sortOrder : 0,
      })
      .select('*')
      .single()

    if (error || !data) {
      throw new AppError(400, error?.message ?? 'Failed to create category.', 'CATEGORY_CREATE_FAILED')
    }
    return data
  },

  async adminUpdateCategory(id: string, patch: Record<string, unknown>) {
    const supabase = getSupabaseClient()
    const payload: Record<string, unknown> = {}
    if (patch.name !== undefined) payload.name = patch.name
    if (patch.slug !== undefined) payload.slug = patch.slug
    if (patch.parentId !== undefined) payload.parent_id = patch.parentId
    if (patch.description !== undefined) payload.description = patch.description
    if (patch.imageUrl !== undefined) payload.image_url = patch.imageUrl
    if (patch.imagePublicId !== undefined) payload.image_public_id = patch.imagePublicId
    if (patch.isActive !== undefined) payload.is_active = patch.isActive
    if (patch.sortOrder !== undefined) payload.sort_order = patch.sortOrder

    const { data, error } = await supabase
      .from('categories')
      .update(payload)
      .eq('id', id)
      .select('*')
      .maybeSingle()

    if (error || !data) {
      throw new AppError(404, 'Category not found.', 'CATEGORY_NOT_FOUND')
    }
    return data
  },

  async adminDeleteCategory(id: string) {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from('categories')
      .delete()
      .eq('id', id)
      .select('id')
      .maybeSingle()

    if (error || !data) {
      throw new AppError(404, 'Category not found.', 'CATEGORY_NOT_FOUND')
    }
    return { deletedId: id }
  },

  async listBrands() {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase.from('brands').select('*').order('name')
    if (error) throw new AppError(500, 'Failed to fetch brands.', 'BRANDS_FETCH_FAILED')
    return data ?? []
  },

  async adminCreateBrand(input: Record<string, unknown>) {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from('brands')
      .insert({
        name: input.name,
        slug: input.slug,
        logo_url: input.logoUrl ?? null,
        logo_public_id: input.logoPublicId ?? null,
        description: input.description ?? null,
        is_active: input.isActive !== false,
      })
      .select('*')
      .single()
    if (error || !data) throw new AppError(400, error?.message ?? 'Failed to create brand.', 'BRAND_CREATE_FAILED')
    return data
  },

  async adminDeleteBrand(id: string) {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase.from('brands').delete().eq('id', id).select('id').maybeSingle()
    if (error || !data) throw new AppError(404, 'Brand not found.', 'BRAND_NOT_FOUND')
    return { deletedId: id }
  },

  async listAttributes() {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase.from('attributes').select('*').order('name')
    if (error) throw new AppError(500, 'Failed to fetch attributes.', 'ATTRIBUTES_FETCH_FAILED')
    return data ?? []
  },

  async adminCreateAttribute(input: Record<string, unknown>) {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from('attributes')
      .insert({
        name: input.name,
        slug: input.slug,
        category_id: input.categoryId ?? null,
        type: input.type ?? 'select',
        values: input.values ?? [],
        is_filterable: input.isFilterable !== false,
        is_required: Boolean(input.isRequired),
        is_active: input.isActive !== false,
      })
      .select('*')
      .single()
    if (error || !data) throw new AppError(400, error?.message ?? 'Failed to create attribute.', 'ATTRIBUTE_CREATE_FAILED')
    return data
  },

  async listBanners() {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase.from('banners').select('*').order('sort_order')
    if (error) throw new AppError(500, 'Failed to fetch banners.', 'BANNERS_FETCH_FAILED')
    return data ?? []
  },

  async adminCreateBanner(input: Record<string, unknown>) {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from('banners')
      .insert({
        title: input.title,
        subtitle: input.subtitle ?? null,
        position: input.position ?? 'homepage_slider',
        image_url: input.imageUrl,
        cloudinary_public_id: input.cloudinaryPublicId ?? null,
        link_url: input.linkUrl ?? null,
        cta_label: input.ctaLabel ?? null,
        status: input.status ?? 'active',
        sort_order: typeof input.sortOrder === 'number' ? input.sortOrder : 0,
        starts_at: input.startsAt ?? null,
        ends_at: input.endsAt ?? null,
      })
      .select('*')
      .single()
    if (error || !data) throw new AppError(400, error?.message ?? 'Failed to create banner.', 'BANNER_CREATE_FAILED')
    return data
  },

  async adminGetProductById(id: string) {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from('products')
      .select(
        '*, category:categories!products_category_id_fkey(id,name,slug), brand:brands(id,name,slug), images:product_images(id,url,color,alt_text,is_primary,sort_order,cloudinary_public_id), variants:product_variants(id,sku,label,color,color_hex,size,price_kobo,is_active)'
      )
      .eq('id', id)
      .maybeSingle()

    if (error || !data) {
      throw new AppError(404, 'Product not found.', 'PRODUCT_NOT_FOUND')
    }
    return data
  },

  async getPublicFacets() {
    const supabase = getSupabaseClient()
    const [cats, brands, variants, products] = await Promise.all([
      supabase.from('categories').select('id,name,slug').eq('is_active', true).order('sort_order'),
      supabase.from('brands').select('id,name,slug').eq('is_active', true).order('name'),
      supabase.from('product_variants').select('color,color_hex,size').eq('is_active', true),
      supabase.from('products').select('price_kobo,source').eq('status', 'published'),
    ])

    const colors = new Map<string, string | null>()
    const sizes = new Set<string>()
    for (const v of variants.data ?? []) {
      if (v.color) colors.set(String(v.color), (v.color_hex as string | null) ?? null)
      if (v.size) sizes.add(String(v.size))
    }

    const prices = (products.data ?? []).map((p) => Number(p.price_kobo))
    const minPriceKobo = prices.length > 0 ? Math.min(...prices) : 0
    const maxPriceKobo = prices.length > 0 ? Math.max(...prices) : 0

    return {
      categories: cats.data ?? [],
      brands: brands.data ?? [],
      colors: Array.from(colors.entries()).map(([name, hex]) => ({ name, hex })),
      sizes: Array.from(sizes),
      priceRange: { minPriceKobo, maxPriceKobo },
    }
  },

  async adminUpdateBrand(id: string, patch: Record<string, unknown>) {
    const supabase = getSupabaseClient()
    const payload: Record<string, unknown> = {}
    if (patch.name !== undefined) payload.name = patch.name
    if (patch.slug !== undefined) payload.slug = patch.slug
    if (patch.logoUrl !== undefined) payload.logo_url = patch.logoUrl
    if (patch.logoPublicId !== undefined) payload.logo_public_id = patch.logoPublicId
    if (patch.description !== undefined) payload.description = patch.description
    if (patch.isActive !== undefined) payload.is_active = patch.isActive

    const { data, error } = await supabase.from('brands').update(payload).eq('id', id).select('*').maybeSingle()
    if (error || !data) throw new AppError(404, 'Brand not found.', 'BRAND_NOT_FOUND')
    return data
  },

  async adminUpdateAttribute(id: string, patch: Record<string, unknown>) {
    const supabase = getSupabaseClient()
    const payload: Record<string, unknown> = {}
    if (patch.name !== undefined) payload.name = patch.name
    if (patch.slug !== undefined) payload.slug = patch.slug
    if (patch.categoryId !== undefined) payload.category_id = patch.categoryId
    if (patch.type !== undefined) payload.type = patch.type
    if (patch.values !== undefined) payload.values = patch.values
    if (patch.isFilterable !== undefined) payload.is_filterable = patch.isFilterable
    if (patch.isRequired !== undefined) payload.is_required = patch.isRequired
    if (patch.isActive !== undefined) payload.is_active = patch.isActive

    const { data, error } = await supabase.from('attributes').update(payload).eq('id', id).select('*').maybeSingle()
    if (error || !data) throw new AppError(404, 'Attribute not found.', 'ATTRIBUTE_NOT_FOUND')
    return data
  },

  async adminDeleteAttribute(id: string) {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase.from('attributes').delete().eq('id', id).select('id').maybeSingle()
    if (error || !data) throw new AppError(404, 'Attribute not found.', 'ATTRIBUTE_NOT_FOUND')
    return { deletedId: id }
  },

  async adminUpdateBanner(id: string, patch: Record<string, unknown>) {
    const supabase = getSupabaseClient()
    const payload: Record<string, unknown> = {}
    if (patch.title !== undefined) payload.title = patch.title
    if (patch.subtitle !== undefined) payload.subtitle = patch.subtitle
    if (patch.position !== undefined) payload.position = patch.position
    if (patch.imageUrl !== undefined) payload.image_url = patch.imageUrl
    if (patch.cloudinaryPublicId !== undefined) payload.cloudinary_public_id = patch.cloudinaryPublicId
    if (patch.linkUrl !== undefined) payload.link_url = patch.linkUrl
    if (patch.ctaLabel !== undefined) payload.cta_label = patch.ctaLabel
    if (patch.status !== undefined) payload.status = patch.status
    if (patch.sortOrder !== undefined) payload.sort_order = patch.sortOrder
    if (patch.startsAt !== undefined) payload.starts_at = patch.startsAt
    if (patch.endsAt !== undefined) payload.ends_at = patch.endsAt

    const { data, error } = await supabase.from('banners').update(payload).eq('id', id).select('*').maybeSingle()
    if (error || !data) throw new AppError(404, 'Banner not found.', 'BANNER_NOT_FOUND')
    return data
  },

  async adminDeleteBanner(id: string) {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase.from('banners').delete().eq('id', id).select('id').maybeSingle()
    if (error || !data) throw new AppError(404, 'Banner not found.', 'BANNER_NOT_FOUND')
    return { deletedId: id }
  },
}
