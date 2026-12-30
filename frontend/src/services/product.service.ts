import {
  mockProductService,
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

// Frontend currently uses mockProductService until backend API integration is enabled.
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
