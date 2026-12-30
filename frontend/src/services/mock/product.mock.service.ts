import {
  categoryFacetGroups,
  productMatchesFacet,
} from '../../data/constants/category-filters'
import { mockProducts, type MockProduct } from '../../data/mock/products.mock'

export type ProductSortOption =
  | 'popular'
  | 'price-asc'
  | 'price-desc'
  | 'discount-desc'
  | 'rating-desc'
  | 'newest'

export type DealBadgeFilter = 'flash' | 'best-sellers' | 'new'

export interface ProductQueryParams {
  categorySlug?: string
  categorySlugs?: string[]
  search?: string
  filter?: 'flash' | 'popular' | 'best-sellers' | 'new'
  dealsOnly?: DealBadgeFilter[]
  source?: 'CHINA' | 'NIGERIA'
  brands?: string[]
  colors?: string[]
  sizes?: string[]
  minPrice?: number
  maxPrice?: number
  minDiscount?: number
  minRating?: number
  availability?: ('IN_STOCK' | 'OUT_OF_STOCK')[]
  facetFilters?: Record<string, string[]>
  sortBy?: ProductSortOption
  limit?: number
  page?: number
  pageSize?: number
}

export interface PaginatedProductsResult {
  items: readonly MockProduct[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

let liveProducts: MockProduct[] | null = null

export function setLiveProducts(items: MockProduct[] | null): void {
  liveProducts = items && items.length > 0 ? items : null
}

function getSourceProducts(): readonly MockProduct[] {
  return liveProducts ?? mockProducts
}

function applyFilters(params: ProductQueryParams = {}): MockProduct[] {
  let result = [...getSourceProducts()]

  if (params.categorySlugs && params.categorySlugs.length > 0) {
    result = result.filter((p) => params.categorySlugs!.includes(p.categorySlug))
  } else if (params.categorySlug) {
    result = result.filter((p) => p.categorySlug === params.categorySlug)
  }

  if (params.source) {
    result = result.filter((p) => p.source === params.source)
  }

  if (params.brands && params.brands.length > 0) {
    result = result.filter((p) => p.brand && params.brands!.includes(p.brand))
  }

  if (params.colors && params.colors.length > 0) {
    result = result.filter(
      (p) => p.colors && p.colors.some((c) => params.colors!.includes(c))
    )
  }

  if (params.sizes && params.sizes.length > 0) {
    result = result.filter(
      (p) => p.sizes && p.sizes.some((s) => params.sizes!.includes(s))
    )
  }

  if (params.dealsOnly && params.dealsOnly.length > 0) {
    result = result.filter((p) =>
      params.dealsOnly!.some((deal) => {
        if (deal === 'flash') return p.isFlashDeal
        if (deal === 'best-sellers') return p.isBestSeller
        if (deal === 'new') return p.isNewArrival
        return false
      })
    )
  }

  if (params.filter === 'flash') {
    result = result.filter((p) => p.isFlashDeal)
  } else if (params.filter === 'popular') {
    result = result.filter((p) => p.isPopular)
  } else if (params.filter === 'best-sellers') {
    result = result.filter((p) => p.isBestSeller)
  } else if (params.filter === 'new') {
    result = result.filter((p) => p.isNewArrival)
  }

  if (params.minPrice !== undefined) {
    result = result.filter((p) => p.price >= params.minPrice!)
  }

  if (params.maxPrice !== undefined) {
    result = result.filter((p) => p.price <= params.maxPrice!)
  }

  if (params.minDiscount !== undefined && params.minDiscount > 0) {
    result = result.filter((p) => p.discount >= params.minDiscount!)
  }

  if (params.minRating !== undefined && params.minRating > 0) {
    result = result.filter((p) => p.rating >= params.minRating!)
  }

  if (params.availability && params.availability.length === 1) {
    const mode = params.availability[0]
    result = result.filter((p) => (mode === 'IN_STOCK' ? p.stock > 0 : p.stock <= 0))
  }

  if (params.facetFilters) {
    for (const [facetId, selectedValues] of Object.entries(params.facetFilters)) {
      if (!selectedValues || selectedValues.length === 0) continue
      const group = categoryFacetGroups.find((g) => g.id === facetId)
      if (!group) continue
      result = result.filter((p) => {
        if (p.categorySlug !== group.categorySlug) return true
        return productMatchesFacet(p, group, selectedValues)
      })
    }
  }

  if (params.search && params.search.trim().length > 0) {
    const q = params.search.trim().toLowerCase()
    result = result.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    )
  }

  switch (params.sortBy) {
    case 'price-asc':
      result.sort((a, b) => a.price - b.price)
      break
    case 'price-desc':
      result.sort((a, b) => b.price - a.price)
      break
    case 'discount-desc':
      result.sort((a, b) => b.discount - a.discount)
      break
    case 'rating-desc':
      result.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount)
      break
    case 'newest':
      result.sort((a, b) => Number(b.isNewArrival) - Number(a.isNewArrival))
      break
    case 'popular':
    default:
      result.sort((a, b) => b.reviewCount - a.reviewCount)
      break
  }

  return result
}

export const mockProductService = {
  getAll(): readonly MockProduct[] {
    return getSourceProducts()
  },

  getCategoryCounts(): Record<string, number> {
    const counts: Record<string, number> = {}
    for (const product of getSourceProducts()) {
      counts[product.categorySlug] = (counts[product.categorySlug] ?? 0) + 1
    }
    return counts
  },

  getBrandCounts(): Record<string, number> {
    const counts: Record<string, number> = {}
    for (const product of getSourceProducts()) {
      if (!product.brand) continue
      counts[product.brand] = (counts[product.brand] ?? 0) + 1
    }
    return counts
  },

  getColorCounts(): Record<string, number> {
    const counts: Record<string, number> = {}
    for (const product of getSourceProducts()) {
      if (!product.colors) continue
      for (const color of product.colors) {
        counts[color] = (counts[color] ?? 0) + 1
      }
    }
    return counts
  },

  getSizeCounts(): Record<string, number> {
    const counts: Record<string, number> = {}
    for (const product of getSourceProducts()) {
      if (!product.sizes) continue
      for (const size of product.sizes) {
        counts[size] = (counts[size] ?? 0) + 1
      }
    }
    return counts
  },

  getFlashDeals(limit = 6): readonly MockProduct[] {
    const source = getSourceProducts()
    const featured = source.filter((p) => p.isFeatured && p.isFlashDeal)
    const rest = source.filter((p) => !p.isFeatured && p.isFlashDeal)
    return [...featured, ...rest].slice(0, limit)
  },

  getPopularProducts(limit = 6): readonly MockProduct[] {
    const source = getSourceProducts()
    const featured = source.filter((p) => p.isFeatured && p.isPopular)
    const rest = source.filter((p) => !p.isFeatured && p.isPopular)
    return [...featured, ...rest].slice(0, limit)
  },

  query(params: ProductQueryParams = {}): readonly MockProduct[] {
    let result = applyFilters(params)
    if (params.limit && params.limit > 0) {
      result = result.slice(0, params.limit)
    }
    return result
  },

  queryPaginated(params: ProductQueryParams = {}): PaginatedProductsResult {
    const filtered = applyFilters(params)
    const pageSize = params.pageSize ?? 24
    const total = filtered.length
    const totalPages = Math.max(1, Math.ceil(total / pageSize))
    const page = Math.min(Math.max(1, params.page ?? 1), totalPages)
    const start = (page - 1) * pageSize
    return {
      items: filtered.slice(start, start + pageSize),
      total,
      page,
      pageSize,
      totalPages,
    }
  },

  getBySlug(slug: string): MockProduct | undefined {
    return getSourceProducts().find((p) => p.slug === slug)
  },
}
