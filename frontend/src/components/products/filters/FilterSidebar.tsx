import { useState } from 'react'
import { ChevronDown, ChevronUp, RotateCcw, X } from 'lucide-react'
import { getFacetsForCategories } from '../../../data/constants/category-filters'
import { categoryService } from '../../../services/category.service'
import type { DealBadgeFilter } from '../../../services/product.service'
import { BrandFilter } from './BrandFilter'
import { ColorSwatchFilter } from './ColorSwatchFilter'
import { FilterSection } from './FilterSection'
import { OptionChecklistFilter } from './OptionChecklistFilter'
import { PriceRangeFilter } from './PriceRangeFilter'
import { SourceToggleFilter } from './SourceToggleFilter'
import {
  CLOTHING_SIZES,
  countActiveFilters,
  dealBadgeOptions,
  discountOptions,
  ratingOptions,
  SHOE_SIZES,
  type CatalogFilterState,
} from './types'

interface FilterSidebarProps {
  filters: CatalogFilterState
  categoryCounts: Record<string, number>
  brandCounts: Record<string, number>
  colorCounts: Record<string, number>
  sizeCounts: Record<string, number>
  maxCatalogPrice: number
  totalResults?: number
  onChange: (next: CatalogFilterState) => void
  onApply: () => void
  onReset: () => void
  isMobileDrawer?: boolean
  onCloseDrawer?: () => void
}

export function FilterSidebar({
  filters,
  categoryCounts,
  brandCounts,
  colorCounts,
  sizeCounts,
  maxCatalogPrice,
  totalResults,
  onChange,
  onApply,
  onReset,
  isMobileDrawer = false,
  onCloseDrawer,
}: FilterSidebarProps) {
  const [showAllCategories, setShowAllCategories] = useState(false)
  const categories = categoryService.getAll()
  const visibleCategories = showAllCategories ? categories : categories.slice(0, 6)
  const activeFacets = getFacetsForCategories(filters.categorySlugs)
  const activeFilterCount = countActiveFilters(filters)

  const toggleCategory = (slug: string) => {
    const exists = filters.categorySlugs.includes(slug)
    const categorySlugs = exists
      ? filters.categorySlugs.filter((s) => s !== slug)
      : [...filters.categorySlugs, slug]

    const validFacetIds = new Set(
      getFacetsForCategories(categorySlugs).map((group) => group.id)
    )
    const nextFacetFilters: Record<string, string[]> = {}
    for (const [key, val] of Object.entries(filters.facetFilters)) {
      if (validFacetIds.has(key)) nextFacetFilters[key] = val
    }

    onChange({ ...filters, categorySlugs, facetFilters: nextFacetFilters })
  }

  const toggleArrayValue = <T extends string>(current: T[], value: T): T[] =>
    current.includes(value)
      ? current.filter((item) => item !== value)
      : [...current, value]

  const toggleFacetOption = (facetId: string, optionValue: string) => {
    const current = filters.facetFilters[facetId] ?? []
    onChange({
      ...filters,
      facetFilters: {
        ...filters.facetFilters,
        [facetId]: toggleArrayValue(current, optionValue),
      },
    })
  }

  const showSizesSection =
    filters.categorySlugs.length === 0 ||
    filters.categorySlugs.includes('fashion-clothing')

  return (
    <div
      className={`flex flex-col bg-white ${
        isMobileDrawer
          ? 'h-full w-full'
          : 'max-h-[calc(100vh-132px)] overflow-hidden rounded-xl border border-[#EAECF0]'
      }`}
    >
      {/* Pinned Header: strictly "Filter" */}
      <div className="flex shrink-0 items-center justify-between border-b border-[#F1F5F9] px-4 py-3">
        <div className="flex items-center gap-2">
          <h2 className="text-[15px] font-semibold tracking-tight text-[#1F242D]">
            Filter
          </h2>
          {activeFilterCount > 0 && (
            <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#FF6B1A] px-1.5 text-[10.5px] font-semibold text-white">
              {activeFilterCount}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={onReset}
              className="text-xs font-medium text-[#6B7280] transition-colors hover:text-[#FF6B1A]"
            >
              Clear all
            </button>
          )}
          {isMobileDrawer && onCloseDrawer && (
            <button
              type="button"
              onClick={onCloseDrawer}
              aria-label="Close filters"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#F3F4F6] text-[#374151] hover:bg-[#E5E7EB]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Independently Scrollable Body */}
      <div className="flex-1 overflow-x-hidden overflow-y-auto overscroll-contain px-4 py-3.5 [scrollbar-width:thin]">
        {/* Categories */}
        <FilterSection
          title="Categories"
          activeCount={filters.categorySlugs.length}
          onClear={() => onChange({ ...filters, categorySlugs: [], facetFilters: {} })}
        >
          <OptionChecklistFilter
            options={visibleCategories.map((cat) => ({
              value: cat.slug,
              label: cat.name,
              count: categoryCounts[cat.slug] ?? 0,
            }))}
            selected={filters.categorySlugs}
            onToggle={toggleCategory}
          />
          {categories.length > 6 && (
            <button
              type="button"
              onClick={() => setShowAllCategories((prev) => !prev)}
              className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-[#FF6B1A] hover:underline"
            >
              <span>{showAllCategories ? 'Show less' : `Show all (${categories.length})`}</span>
              {showAllCategories ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>
          )}
        </FilterSection>

        {/* Dynamic Category Facets */}
        {activeFacets.map((group) => {
          const selectedValues = filters.facetFilters[group.id] ?? []
          return (
            <FilterSection
              key={group.id}
              title={group.label}
              activeCount={selectedValues.length}
              onClear={() =>
                onChange({
                  ...filters,
                  facetFilters: { ...filters.facetFilters, [group.id]: [] },
                })
              }
            >
              <OptionChecklistFilter
                options={group.options.map((opt) => ({
                  value: opt.value,
                  label: opt.label,
                }))}
                selected={selectedValues}
                onToggle={(val) => toggleFacetOption(group.id, val)}
                maxHeightClass="max-h-52"
              />
            </FilterSection>
          )
        })}

        {/* Color Swatches */}
        <FilterSection
          title="Color"
          activeCount={filters.colors.length}
          onClear={() => onChange({ ...filters, colors: [] })}
        >
          <ColorSwatchFilter
            selected={filters.colors}
            counts={colorCounts}
            onToggle={(color) =>
              onChange({ ...filters, colors: toggleArrayValue(filters.colors, color) })
            }
          />
        </FilterSection>

        {/* Brand */}
        <FilterSection
          title="Brand"
          activeCount={filters.brands.length}
          onClear={() => onChange({ ...filters, brands: [] })}
        >
          <BrandFilter
            selected={filters.brands}
            counts={brandCounts}
            onToggle={(brand) =>
              onChange({ ...filters, brands: toggleArrayValue(filters.brands, brand) })
            }
          />
        </FilterSection>

        {/* Price Range */}
        <FilterSection
          title="Price"
          activeCount={filters.priceRangeId !== 'any' ? 1 : 0}
          onClear={() =>
            onChange({
              ...filters,
              priceRangeId: 'any',
              customMinPrice: '',
              customMaxPrice: '',
            })
          }
        >
          <PriceRangeFilter
            priceRangeId={filters.priceRangeId}
            customMinPrice={filters.customMinPrice}
            customMaxPrice={filters.customMaxPrice}
            maxCatalogPrice={maxCatalogPrice}
            onSelectPreset={(presetId) =>
              onChange({
                ...filters,
                priceRangeId: presetId,
                customMinPrice: '',
                customMaxPrice: '',
              })
            }
            onChangeCustom={(min, max) =>
              onChange({
                ...filters,
                priceRangeId: min === '' && max === '' ? 'any' : 'custom',
                customMinPrice: min,
                customMaxPrice: max,
              })
            }
          />
        </FilterSection>

        {/* Sizes */}
        {showSizesSection && Object.keys(sizeCounts).length > 0 && (
          <FilterSection
            title="Size"
            activeCount={filters.sizes.length}
            defaultOpen={filters.categorySlugs.includes('fashion-clothing')}
            onClear={() => onChange({ ...filters, sizes: [] })}
          >
            <div className="space-y-2.5">
              <div>
                <p className="mb-1.5 text-[10.5px] font-medium text-[#6B7280]">Apparel</p>
                <div className="flex flex-wrap gap-1.5">
                  {CLOTHING_SIZES.map((size) => {
                    const active = filters.sizes.includes(size)
                    return (
                      <button
                        key={size}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          onChange({
                            ...filters,
                            sizes: toggleArrayValue(filters.sizes, size),
                          })
                        }
                        className={`min-w-[38px] rounded-md border px-2 py-1 text-[11px] transition-colors ${
                          active
                            ? 'border-[#FF6B1A] bg-[#FFF4EC] font-semibold text-[#FF6B1A]'
                            : 'border-[#E5E7EB] bg-white text-[#374151] hover:border-[#D1D5DB] hover:bg-[#F8FAFC]'
                        }`}
                      >
                        {size}
                      </button>
                    )
                  })}
                </div>
              </div>
              <div>
                <p className="mb-1.5 text-[10.5px] font-medium text-[#6B7280]">Footwear (EU)</p>
                <div className="flex flex-wrap gap-1.5">
                  {SHOE_SIZES.map((size) => {
                    const active = filters.sizes.includes(size)
                    return (
                      <button
                        key={size}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          onChange({
                            ...filters,
                            sizes: toggleArrayValue(filters.sizes, size),
                          })
                        }
                        className={`min-w-[34px] rounded-md border px-2 py-1 text-[11px] transition-colors ${
                          active
                            ? 'border-[#FF6B1A] bg-[#FFF4EC] font-semibold text-[#FF6B1A]'
                            : 'border-[#E5E7EB] bg-white text-[#374151] hover:border-[#D1D5DB] hover:bg-[#F8FAFC]'
                        }`}
                      >
                        {size}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          </FilterSection>
        )}

        {/* Source & Shipping */}
        <FilterSection
          title="Shipping & Source"
          activeCount={filters.source !== 'ALL' ? 1 : 0}
          onClear={() => onChange({ ...filters, source: 'ALL' })}
        >
          <SourceToggleFilter
            value={filters.source}
            onChange={(source) => onChange({ ...filters, source })}
          />
        </FilterSection>

        {/* Deals & Badges */}
        <FilterSection
          title="Deals & Highlights"
          activeCount={filters.dealsOnly.length}
          onClear={() => onChange({ ...filters, dealsOnly: [] })}
        >
          <div className="flex flex-wrap gap-1.5">
            {dealBadgeOptions.map((deal) => {
              const active = filters.dealsOnly.includes(deal.value)
              return (
                <button
                  key={deal.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    onChange({
                      ...filters,
                      dealsOnly: toggleArrayValue<DealBadgeFilter>(
                        filters.dealsOnly,
                        deal.value
                      ),
                    })
                  }
                  className={`rounded-md border px-2.5 py-1 text-[11px] transition-colors ${
                    active
                      ? 'border-[#FF6B1A] bg-[#FFF4EC] font-medium text-[#FF6B1A]'
                      : 'border-[#E5E7EB] bg-white text-[#374151] hover:border-[#D1D5DB] hover:bg-[#F8FAFC]'
                  }`}
                >
                  {deal.label}
                </button>
              )
            })}
          </div>
        </FilterSection>

        {/* Discount */}
        <FilterSection
          title="Discount"
          activeCount={filters.minDiscount > 0 ? 1 : 0}
          onClear={() => onChange({ ...filters, minDiscount: 0 })}
        >
          <div className="flex flex-wrap gap-1.5">
            {discountOptions.map((opt) => {
              const active = filters.minDiscount === opt.value
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChange({ ...filters, minDiscount: opt.value })}
                  className={`rounded-md border px-2.5 py-1 text-[11px] transition-colors ${
                    active
                      ? 'border-[#FF6B1A] bg-[#FFF4EC] font-medium text-[#FF6B1A]'
                      : 'border-[#E5E7EB] bg-white text-[#374151] hover:border-[#D1D5DB] hover:bg-[#F8FAFC]'
                  }`}
                >
                  {opt.label}
                </button>
              )
            })}
          </div>
        </FilterSection>

        {/* Rating */}
        <FilterSection
          title="Customer Rating"
          activeCount={filters.minRating > 0 ? 1 : 0}
          onClear={() => onChange({ ...filters, minRating: 0 })}
        >
          <OptionChecklistFilter
            mode="radio"
            options={ratingOptions.map((opt) => ({
              value: String(opt.value),
              label: opt.label,
              stars: opt.stars,
            }))}
            selected={[String(filters.minRating)]}
            onToggle={(val) => onChange({ ...filters, minRating: Number(val) })}
          />
        </FilterSection>

        {/* Availability */}
        <FilterSection
          title="Availability"
          activeCount={filters.availability.length}
          defaultOpen={false}
          onClear={() => onChange({ ...filters, availability: [] })}
        >
          <OptionChecklistFilter
            options={[
              { value: 'IN_STOCK', label: 'In Stock' },
              { value: 'OUT_OF_STOCK', label: 'Out of Stock' },
            ]}
            selected={filters.availability}
            onToggle={(val) =>
              onChange({
                ...filters,
                availability: toggleArrayValue(
                  filters.availability,
                  val as 'IN_STOCK' | 'OUT_OF_STOCK'
                ),
              })
            }
          />
        </FilterSection>
      </div>

      {/* Pinned Footer */}
      <div className="shrink-0 border-t border-[#F1F5F9] bg-white px-4 py-3">
        {isMobileDrawer ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onReset()
              }}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-[#E5E7EB] px-3.5 text-xs font-medium text-[#374151] hover:bg-[#F8FAFC]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset
            </button>
            <button
              type="button"
              onClick={() => {
                onApply()
                onCloseDrawer?.()
              }}
              className="inline-flex h-10 flex-1 items-center justify-center rounded-lg bg-[#FF6B1A] text-xs font-semibold text-white transition-colors hover:bg-[#E85A0D]"
            >
              Show {totalResults ?? 0} Results
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#6B7280]">
              {totalResults !== undefined ? (
                <>
                  <strong className="font-semibold text-[#1F242D]">
                    {totalResults}
                  </strong>{' '}
                  results
                </>
              ) : (
                'Live filtering enabled'
              )}
            </span>
            <button
              type="button"
              onClick={onReset}
              disabled={activeFilterCount === 0}
              className="inline-flex items-center gap-1 font-medium text-[#4B5563] transition-colors hover:text-[#FF6B1A] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              Reset
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
