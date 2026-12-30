import type { DealBadgeFilter } from '../../../services/product.service'

export interface CatalogFilterState {
  categorySlugs: string[]
  brands: string[]
  colors: string[]
  sizes: string[]
  dealsOnly: DealBadgeFilter[]
  priceRangeId: string
  customMinPrice: string
  customMaxPrice: string
  minDiscount: number
  minRating: number
  source: 'ALL' | 'CHINA' | 'NIGERIA'
  availability: ('IN_STOCK' | 'OUT_OF_STOCK')[]
  facetFilters: Record<string, string[]>
}

export const defaultCatalogFilters: CatalogFilterState = {
  categorySlugs: [],
  brands: [],
  colors: [],
  sizes: [],
  dealsOnly: [],
  priceRangeId: 'any',
  customMinPrice: '',
  customMaxPrice: '',
  minDiscount: 0,
  minRating: 0,
  source: 'ALL',
  availability: [],
  facetFilters: {},
}

export interface PriceRangeOption {
  id: string
  label: string
  min: number | undefined
  max: number | undefined
}

export const priceRangeOptions: readonly PriceRangeOption[] = [
  { id: 'any', label: 'Any Price', min: undefined, max: undefined },
  { id: 'under-5k', label: 'Under 5k', min: 0, max: 5000 },
  { id: '5k-15k', label: '5k – 15k', min: 5001, max: 15000 },
  { id: '15k-50k', label: '15k – 50k', min: 15001, max: 50000 },
  { id: 'above-50k', label: 'Above 50k', min: 50001, max: undefined },
]

export const discountOptions = [
  { value: 0, label: 'Any' },
  { value: 10, label: '10%+' },
  { value: 20, label: '20%+' },
  { value: 30, label: '30%+' },
  { value: 50, label: '50%+' },
] as const

export const ratingOptions = [
  { value: 0, label: 'Any Rating', stars: 0 },
  { value: 4.8, label: '4.8 & up', stars: 5 },
  { value: 4.5, label: '4.5 & up', stars: 4 },
  { value: 4.0, label: '4.0 & up', stars: 3 },
  { value: 3.5, label: '3.5 & up', stars: 3 },
] as const

export const dealBadgeOptions: readonly { value: DealBadgeFilter; label: string }[] = [
  { value: 'flash', label: 'Flash Deals' },
  { value: 'best-sellers', label: 'Best Sellers' },
  { value: 'new', label: 'New Arrivals' },
]

export interface ColorSwatchOption {
  name: string
  hex: string
  isLight?: boolean
}

export const FILTER_COLOR_SWATCHES: readonly ColorSwatchOption[] = [
  { name: 'Black', hex: '#111827' },
  { name: 'White', hex: '#FFFFFF', isLight: true },
  { name: 'Silver', hex: '#CBD5E1', isLight: true },
  { name: 'Gold', hex: '#D4AF37', isLight: true },
  { name: 'Blue', hex: '#2563EB' },
  { name: 'Navy', hex: '#1E3A8A' },
  { name: 'Red', hex: '#DC2626' },
  { name: 'Green', hex: '#16A34A' },
  { name: 'Beige', hex: '#E6D5B8', isLight: true },
  { name: 'Brown', hex: '#78350F' },
  { name: 'Pink', hex: '#EC4899' },
  { name: 'Orange', hex: '#FF6B1A' },
]

export const CLOTHING_SIZES = ['S', 'M', 'L', 'XL', 'XXL'] as const
export const SHOE_SIZES = ['38', '39', '40', '41', '42', '43', '44'] as const

export function countActiveFilters(filters: CatalogFilterState): number {
  let count = 0
  count += filters.categorySlugs.length
  count += filters.brands.length
  count += filters.colors.length
  count += filters.sizes.length
  count += filters.dealsOnly.length
  if (filters.priceRangeId !== 'any') count += 1
  if (filters.minDiscount > 0) count += 1
  if (filters.minRating > 0) count += 1
  if (filters.source !== 'ALL') count += 1
  count += filters.availability.length
  for (const values of Object.values(filters.facetFilters)) {
    count += values.length
  }
  return count
}
