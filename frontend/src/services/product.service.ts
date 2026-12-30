import type { MockProduct } from '../data/mock/products.mock'
import {
  mockProductService,
  setLiveProducts,
  type DealBadgeFilter,
  type PaginatedProductsResult,
  type ProductQueryParams,
  type ProductSortOption,
} from './mock/product.mock.service'

export type {
  DealBadgeFilter,
  PaginatedProductsResult,
  ProductQueryParams,
  ProductSortOption,
}

export interface ApiStorefrontProduct {
  id: string
  name: string
  subtitle?: string | null
  slug: string
  price_kobo?: number | null
  original_price_kobo?: number | null
  source?: 'CHINA' | 'NIGERIA'
  delivery_estimate?: string | null
  rating_avg?: number | null
  review_count?: number | null
  is_featured?: boolean
  is_flash_deal?: boolean
  is_popular?: boolean
  is_best_seller?: boolean
  is_new_arrival?: boolean
  category?: { name?: string; slug?: string } | Array<{ name?: string; slug?: string }> | null
  brand?: { name?: string } | Array<{ name?: string }> | null
  images?: Array<{ url: string; is_primary?: boolean; color?: string | null }> | null
}

export function mapApiProductToStorefront(row: ApiStorefrontProduct): MockProduct {
  const cat = Array.isArray(row.category) ? row.category[0] : row.category
  const brand = Array.isArray(row.brand) ? row.brand[0] : row.brand
  const imgs = row.images ?? []
  const primaryImg = imgs.find((i) => i.is_primary)?.url ?? imgs[0]?.url ?? ''
  const price = Math.round(Number(row.price_kobo ?? 0)) / 100
  const originalPrice =
    row.original_price_kobo && Number(row.original_price_kobo) > Number(row.price_kobo ?? 0)
      ? Math.round(Number(row.original_price_kobo)) / 100
      : price
  const discount =
    originalPrice > price ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0
  const colors = Array.from(
    new Set(imgs.map((i) => i.color).filter((c): c is string => Boolean(c)))
  )

  return {
    id: row.id,
    name: row.name,
    subtitle: row.subtitle ?? '',
    slug: row.slug,
    price,
    originalPrice,
    currency: 'NGN',
    image: primaryImg,
    category: cat?.name ?? 'General',
    categorySlug: cat?.slug ?? 'electronics',
    brand: brand?.name ?? undefined,
    colors: colors.length > 0 ? colors : undefined,
    status: 'Published',
    source: row.source === 'NIGERIA' ? 'NIGERIA' : 'CHINA',
    deliveryEstimate: row.delivery_estimate ?? '7–21 days',
    rating: Number(row.rating_avg ?? 0) || 4.7,
    reviewCount: Number(row.review_count ?? 0),
    discount,
    stock: 25,
    isFeatured: Boolean(row.is_featured),
    isFlashDeal: Boolean(row.is_flash_deal),
    isPopular: Boolean(row.is_popular),
    isBestSeller: Boolean(row.is_best_seller),
    isNewArrival: Boolean(row.is_new_arrival),
  }
}

export { setLiveProducts }

// Seamlessly serves live Supabase products once hydrated in API mode (real UUIDs for checkout).
export const productService = {
  getAll: () => mockProductService.getAll(),
  getCategoryCounts: () => mockProductService.getCategoryCounts(),
  getBrandCounts: () => mockProductService.getBrandCounts(),
  getColorCounts: () => mockProductService.getColorCounts(),
  getSizeCounts: () => mockProductService.getSizeCounts(),
  getFlashDeals: (limit?: number) => mockProductService.getFlashDeals(limit),
  getPopularProducts: (limit?: number) => mockProductService.getPopularProducts(limit),
  query: (params?: ProductQueryParams) => mockProductService.query(params),
  queryPaginated: (params?: ProductQueryParams) =>
    mockProductService.queryPaginated(params),
  getBySlug: (slug: string) => mockProductService.getBySlug(slug),
}
