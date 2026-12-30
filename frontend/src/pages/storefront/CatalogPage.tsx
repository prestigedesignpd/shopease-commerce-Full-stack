import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Check,
  ChevronDown,
  ChevronRight,
  LayoutGrid,
  List,
  SlidersHorizontal,
} from 'lucide-react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { Container } from '../../components/common/Container'
import { Pagination } from '../../components/common/Pagination'
import {
  ActiveFilterChips,
  countActiveFilters,
  defaultCatalogFilters,
  FilterSidebar,
  priceRangeOptions,
  type CatalogFilterState,
} from '../../components/products/filters'
import { ProductCard } from '../../components/products/ProductCard'
import { ProductListItem } from '../../components/products/ProductListItem'
import { categoryService } from '../../services/category.service'
import { productService, type ProductSortOption } from '../../services/product.service'

const PAGE_SIZE = 24

const sortOptions: { value: ProductSortOption; label: string }[] = [
  { value: 'popular', label: 'Most Popular' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'discount-desc', label: 'Highest Discount' },
  { value: 'rating-desc', label: 'Top Rated' },
  { value: 'newest', label: 'Newest Arrivals' },
]

export function CatalogPage() {
  const { slug } = useParams()
  const [searchParams] = useSearchParams()

  const query = searchParams.get('q') ?? ''
  const sourceParam = searchParams.get('source')
  const normalizedSourceParam: 'ALL' | 'CHINA' | 'NIGERIA' =
    sourceParam === 'CHINA' || sourceParam === 'NIGERIA' ? sourceParam : 'ALL'
  const filterParam = searchParams.get('filter') as
    | 'flash'
    | 'popular'
    | 'best-sellers'
    | 'new'
    | null

  const [draftFilters, setDraftFilters] = useState<CatalogFilterState>(() => ({
    ...defaultCatalogFilters,
    categorySlugs: slug ? [slug] : [],
    source: normalizedSourceParam,
  }))
  const [appliedFilters, setAppliedFilters] = useState<CatalogFilterState>(() => ({
    ...defaultCatalogFilters,
    categorySlugs: slug ? [slug] : [],
    source: normalizedSourceParam,
  }))
  const [sortBy, setSortBy] = useState<ProductSortOption>('popular')
  const [isSortOpen, setIsSortOpen] = useState(false)
  const sortMenuRef = useRef<HTMLDivElement>(null)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [page, setPage] = useState(1)
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false)

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (
        sortMenuRef.current &&
        !sortMenuRef.current.contains(event.target as Node)
      ) {
        setIsSortOpen(false)
      }
    }
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsSortOpen(false)
        setIsMobileFilterOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    document.addEventListener('keydown', handleEsc)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      document.removeEventListener('keydown', handleEsc)
    }
  }, [])

  // Keep category & source selection synced when navigating via URL
  useEffect(() => {
    const next: CatalogFilterState = {
      ...defaultCatalogFilters,
      categorySlugs: slug ? [slug] : [],
      source: normalizedSourceParam,
    }
    setDraftFilters(next)
    setAppliedFilters(next)
    setPage(1)
  }, [slug, normalizedSourceParam])

  useEffect(() => {
    setPage(1)
  }, [query, filterParam])

  const categoryCounts = useMemo(() => productService.getCategoryCounts(), [])
  const brandCounts = useMemo(() => productService.getBrandCounts(), [])
  const colorCounts = useMemo(() => productService.getColorCounts(), [])
  const sizeCounts = useMemo(() => productService.getSizeCounts(), [])
  const maxCatalogPrice = useMemo(() => {
    const all = productService.getAll()
    return all.reduce((max, item) => Math.max(max, item.price), 50000)
  }, [])
  const activeFilterCount = countActiveFilters(appliedFilters)
  const activeCategory = slug ? categoryService.getBySlug(slug) : undefined

  const priceRange = priceRangeOptions.find((o) => o.id === appliedFilters.priceRangeId)
  const parsedMin =
    appliedFilters.priceRangeId === 'custom' && appliedFilters.customMinPrice !== ''
      ? Number(appliedFilters.customMinPrice)
      : priceRange?.min
  const parsedMax =
    appliedFilters.priceRangeId === 'custom' && appliedFilters.customMaxPrice !== ''
      ? Number(appliedFilters.customMaxPrice)
      : priceRange?.max

  const paginated = useMemo(
    () =>
      productService.queryPaginated({
        categorySlugs:
          appliedFilters.categorySlugs.length > 0
            ? appliedFilters.categorySlugs
            : undefined,
        search: query,
        filter: filterParam ?? undefined,
        source: appliedFilters.source === 'ALL' ? undefined : appliedFilters.source,
        brands:
          appliedFilters.brands.length > 0 ? appliedFilters.brands : undefined,
        colors:
          appliedFilters.colors.length > 0 ? appliedFilters.colors : undefined,
        sizes: appliedFilters.sizes.length > 0 ? appliedFilters.sizes : undefined,
        dealsOnly:
          appliedFilters.dealsOnly.length > 0 ? appliedFilters.dealsOnly : undefined,
        minPrice: Number.isFinite(parsedMin) ? parsedMin : undefined,
        maxPrice: Number.isFinite(parsedMax) ? parsedMax : undefined,
        minDiscount: appliedFilters.minDiscount || undefined,
        minRating: appliedFilters.minRating || undefined,
        availability:
          appliedFilters.availability.length > 0
            ? appliedFilters.availability
            : undefined,
        facetFilters: appliedFilters.facetFilters,
        sortBy,
        page,
        pageSize: PAGE_SIZE,
      }),
    [appliedFilters, query, filterParam, parsedMin, parsedMax, sortBy, page]
  )

  const handleFiltersChange = (next: CatalogFilterState) => {
    setDraftFilters(next)
    setAppliedFilters(next)
    setPage(1)
  }

  const handleApplyFilters = () => {
    setAppliedFilters(draftFilters)
    setPage(1)
  }

  const handleResetFilters = () => {
    setDraftFilters(defaultCatalogFilters)
    setAppliedFilters(defaultCatalogFilters)
    setPage(1)
  }

  const handlePageChange = (nextPage: number) => {
    setPage(nextPage)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const pageTitle = activeCategory
    ? activeCategory.name
    : query
      ? `Results for "${query}"`
      : filterParam === 'flash'
        ? 'Flash Deals'
        : filterParam === 'popular'
          ? 'Popular Products'
          : filterParam === 'best-sellers'
            ? 'Best Sellers'
            : filterParam === 'new'
              ? 'New Arrivals'
              : 'Shop All Products'

  const startItem = paginated.total === 0 ? 0 : (paginated.page - 1) * PAGE_SIZE + 1
  const endItem = Math.min(paginated.page * PAGE_SIZE, paginated.total)

  return (
    <div className="w-full bg-white">
      <Container className="px-2 py-3 sm:px-6 sm:py-5 lg:px-8">
        <div className="flex gap-5">
        {/* Desktop Sticky Filter Sidebar */}
        <aside className="hidden w-[256px] shrink-0 lg:block">
          <div className="sticky top-[116px]">
            <FilterSidebar
              filters={draftFilters}
              categoryCounts={categoryCounts}
              brandCounts={brandCounts}
              colorCounts={colorCounts}
              sizeCounts={sizeCounts}
              maxCatalogPrice={maxCatalogPrice}
              totalResults={paginated.total}
              onChange={handleFiltersChange}
              onApply={handleApplyFilters}
              onReset={handleResetFilters}
            />
          </div>
        </aside>

        {/* Mobile Filter Drawer */}
        {isMobileFilterOpen && (
          <div
            className="fixed inset-0 z-50 lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Filter products"
          >
            <button
              type="button"
              onClick={() => setIsMobileFilterOpen(false)}
              className="absolute inset-0 bg-black/50 backdrop-blur-[1px]"
              aria-label="Close filter drawer"
            />
            <div className="relative h-full w-[88%] max-w-[336px] shadow-2xl">
              <FilterSidebar
                filters={draftFilters}
                categoryCounts={categoryCounts}
                brandCounts={brandCounts}
                colorCounts={colorCounts}
                sizeCounts={sizeCounts}
                maxCatalogPrice={maxCatalogPrice}
                totalResults={paginated.total}
                onChange={handleFiltersChange}
                onApply={handleApplyFilters}
                onReset={handleResetFilters}
                isMobileDrawer
                onCloseDrawer={() => setIsMobileFilterOpen(false)}
              />
            </div>
          </div>
        )}

        {/* Right Main Column */}
        <div className="min-w-0 flex-1 space-y-4">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[#6B7280]">
            <Link to="/" className="hover:text-[#FF6B1A]">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <Link to="/products" className="hover:text-[#FF6B1A]">
              Shop
            </Link>
            {activeCategory && (
              <>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="font-medium text-[#1F242D]">{activeCategory.name}</span>
              </>
            )}
          </nav>

          {/* Header & Controls Row */}
          <div className="flex flex-col justify-between gap-2.5 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-[#1F242D] sm:text-2xl">
                {pageTitle}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Mobile Filter trigger */}
              <button
                type="button"
                onClick={() => setIsMobileFilterOpen(true)}
                className="inline-flex h-8 items-center gap-1.5 rounded-none border border-[#E5E7EB] bg-white px-2.5 text-xs font-medium text-[#1F242D] hover:border-[#FF6B1A] lg:hidden"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Filter</span>
                {activeFilterCount > 0 && (
                  <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#FF6B1A] px-1 text-[10px] font-semibold text-white">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              {/* Custom Sort By Dropdown Card */}
              <div ref={sortMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setIsSortOpen((open) => !open)}
                  aria-haspopup="listbox"
                  aria-expanded={isSortOpen}
                  className="inline-flex h-8 items-center gap-1.5 rounded-none border border-[#E5E7EB] bg-white px-2.5 text-xs font-normal text-[#6B7280] transition-colors hover:border-[#FF6B1A]"
                >
                  <span className="hidden sm:inline">Sort by:</span>
                  <span className="font-medium text-[#1F242D]">
                    {sortOptions.find((o) => o.value === sortBy)?.label}
                  </span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 text-[#6B7280] transition-transform ${
                      isSortOpen ? 'rotate-180 text-[#FF6B1A]' : ''
                    }`}
                  />
                </button>

                {isSortOpen && (
                  <ul
                    role="listbox"
                    aria-label="Sort products"
                    className="absolute top-full right-0 z-30 mt-1 w-48 overflow-hidden rounded-none border border-[#E5E7EB] bg-white p-1 shadow-lg"
                  >
                    {sortOptions.map((opt) => {
                      const active = opt.value === sortBy
                      return (
                        <li key={opt.value}>
                          <button
                            type="button"
                            role="option"
                            aria-selected={active}
                            onClick={() => {
                              setSortBy(opt.value)
                              setPage(1)
                              setIsSortOpen(false)
                            }}
                            className={`flex w-full items-center justify-between rounded-none px-2.5 py-1.5 text-left text-xs transition-colors ${
                              active
                                ? 'bg-[#FFF4EC] font-medium text-[#FF6B1A]'
                                : 'font-normal text-[#374151] hover:bg-[#F5F6F8] hover:text-[#1F242D]'
                            }`}
                          >
                            <span>{opt.label}</span>
                            {active && <Check className="h-3.5 w-3.5 text-[#FF6B1A]" />}
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </div>

              {/* View Mode Toggle */}
              <div className="flex overflow-hidden rounded-none border border-[#E5E7EB] bg-white">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  aria-label="Grid view"
                  aria-pressed={viewMode === 'grid'}
                  className={`inline-flex h-8 w-8 items-center justify-center transition-colors ${
                    viewMode === 'grid'
                      ? 'bg-[#FF6B1A] text-white'
                      : 'text-[#4B5563] hover:bg-[#F5F6F8]'
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  aria-label="List view"
                  aria-pressed={viewMode === 'list'}
                  className={`inline-flex h-8 w-8 items-center justify-center transition-colors ${
                    viewMode === 'list'
                      ? 'bg-[#FF6B1A] text-white'
                      : 'text-[#4B5563] hover:bg-[#F5F6F8]'
                  }`}
                >
                  <List className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Active Filter Pills */}
          <ActiveFilterChips
            filters={appliedFilters}
            onChange={handleFiltersChange}
            onReset={handleResetFilters}
          />

          {/* Results Count & Top Pagination */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="text-xs font-medium text-[#4B5563]">
              Showing{' '}
              <span className="font-bold text-[#1F242D]">
                {startItem}–{endItem}
              </span>{' '}
              of <span className="font-bold text-[#1F242D]">{paginated.total}</span>{' '}
              products
            </p>
            <Pagination
              currentPage={paginated.page}
              totalPages={paginated.totalPages}
              onPageChange={handlePageChange}
            />
          </div>

          {/* Product Listing */}
          {paginated.items.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#D1D5DB] bg-white px-6 py-16 text-center">
              <p className="text-base font-bold text-[#1F242D]">
                No products match your filters
              </p>
              <p className="mt-1 text-sm text-[#6B7280]">
                Try broadening your price range, clearing categories, or resetting filters.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-4 inline-flex h-9 items-center justify-center rounded-lg bg-[#FF6B1A] px-5 text-xs font-semibold text-white hover:bg-[#E85A0D]"
              >
                Reset Filters
              </button>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 sm:gap-2.5 lg:grid-cols-4 lg:gap-3">
              {paginated.items.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  showRating
                  showCartIcon
                  hideBorder
                />
              ))}
            </div>
          ) : (
            <div className="space-y-2.5">
              {paginated.items.map((product) => (
                <ProductListItem key={product.id} product={product} />
              ))}
            </div>
          )}

          {/* Bottom Pagination */}
          {paginated.totalPages > 1 && (
            <div className="flex justify-center pt-4 sm:justify-end">
              <Pagination
                currentPage={paginated.page}
                totalPages={paginated.totalPages}
                onPageChange={handlePageChange}
              />
            </div>
          )}
        </div>
        </div>
      </Container>
    </div>
  )
}
