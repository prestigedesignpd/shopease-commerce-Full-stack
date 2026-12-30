import { X } from 'lucide-react'
import { categoryFacetGroups } from '../../../data/constants/category-filters'
import { categoryService } from '../../../services/category.service'
import { formatNaira } from '../../../utils/currency'
import {
  dealBadgeOptions,
  FILTER_COLOR_SWATCHES,
  priceRangeOptions,
  type CatalogFilterState,
} from './types'

interface ActiveFilterChipsProps {
  filters: CatalogFilterState
  onChange: (next: CatalogFilterState) => void
  onReset: () => void
}

interface FilterChipItem {
  key: string
  label: string
  swatchHex?: string
  onRemove: () => void
}

export function ActiveFilterChips({
  filters,
  onChange,
  onReset,
}: ActiveFilterChipsProps) {
  const categories = categoryService.getAll()
  const chips: FilterChipItem[] = []

  for (const slug of filters.categorySlugs) {
    const cat = categories.find((c) => c.slug === slug)
    chips.push({
      key: `cat-${slug}`,
      label: cat?.name ?? slug,
      onRemove: () =>
        onChange({
          ...filters,
          categorySlugs: filters.categorySlugs.filter((s) => s !== slug),
        }),
    })
  }

  for (const brand of filters.brands) {
    chips.push({
      key: `brand-${brand}`,
      label: brand,
      onRemove: () =>
        onChange({ ...filters, brands: filters.brands.filter((b) => b !== brand) }),
    })
  }

  for (const color of filters.colors) {
    const swatch = FILTER_COLOR_SWATCHES.find((s) => s.name === color)
    chips.push({
      key: `color-${color}`,
      label: color,
      swatchHex: swatch?.hex,
      onRemove: () =>
        onChange({ ...filters, colors: filters.colors.filter((c) => c !== color) }),
    })
  }

  for (const size of filters.sizes) {
    chips.push({
      key: `size-${size}`,
      label: `Size: ${size}`,
      onRemove: () =>
        onChange({ ...filters, sizes: filters.sizes.filter((s) => s !== size) }),
    })
  }

  for (const deal of filters.dealsOnly) {
    const meta = dealBadgeOptions.find((d) => d.value === deal)
    chips.push({
      key: `deal-${deal}`,
      label: meta?.label ?? deal,
      onRemove: () =>
        onChange({
          ...filters,
          dealsOnly: filters.dealsOnly.filter((d) => d !== deal),
        }),
    })
  }

  if (filters.priceRangeId !== 'any') {
    let label = 'Custom price'
    if (filters.priceRangeId === 'custom') {
      const min = filters.customMinPrice ? formatNaira(Number(filters.customMinPrice)) : formatNaira(0)
      const max = filters.customMaxPrice ? formatNaira(Number(filters.customMaxPrice)) : 'Any'
      label = `${min} – ${max}`
    } else {
      const preset = priceRangeOptions.find((p) => p.id === filters.priceRangeId)
      if (preset?.min !== undefined && preset?.max !== undefined) {
        label = `${formatNaira(preset.min)} – ${formatNaira(preset.max)}`
      } else if (preset?.min !== undefined) {
        label = `${formatNaira(preset.min)}+`
      } else if (preset?.max !== undefined) {
        label = `Under ${formatNaira(preset.max)}`
      }
    }
    chips.push({
      key: 'price',
      label,
      onRemove: () =>
        onChange({
          ...filters,
          priceRangeId: 'any',
          customMinPrice: '',
          customMaxPrice: '',
        }),
    })
  }

  if (filters.minDiscount > 0) {
    chips.push({
      key: 'discount',
      label: `${filters.minDiscount}%+ off`,
      onRemove: () => onChange({ ...filters, minDiscount: 0 }),
    })
  }

  if (filters.minRating > 0) {
    chips.push({
      key: 'rating',
      label: `${filters.minRating}★ & up`,
      onRemove: () => onChange({ ...filters, minRating: 0 }),
    })
  }

  if (filters.source !== 'ALL') {
    chips.push({
      key: 'source',
      label: filters.source === 'NIGERIA' ? 'Nigeria Stock' : 'China Import',
      onRemove: () => onChange({ ...filters, source: 'ALL' }),
    })
  }

  for (const avail of filters.availability) {
    chips.push({
      key: `avail-${avail}`,
      label: avail === 'IN_STOCK' ? 'In Stock' : 'Out of Stock',
      onRemove: () =>
        onChange({
          ...filters,
          availability: filters.availability.filter((a) => a !== avail),
        }),
    })
  }

  for (const [facetId, values] of Object.entries(filters.facetFilters)) {
    const group = categoryFacetGroups.find((g) => g.id === facetId)
    for (const val of values) {
      const opt = group?.options.find((o) => o.value === val)
      chips.push({
        key: `facet-${facetId}-${val}`,
        label: opt?.label ?? val,
        onRemove: () =>
          onChange({
            ...filters,
            facetFilters: {
              ...filters.facetFilters,
              [facetId]: values.filter((v) => v !== val),
            },
          }),
      })
    }
  }

  if (chips.length === 0) return null

  return (
    <div className="flex flex-wrap items-center gap-1.5" aria-label="Active filters">
      {chips.map((chip) => (
        <button
          key={chip.key}
          type="button"
          onClick={chip.onRemove}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#FFD6BC] bg-[#FFF4EC] px-2.5 py-1 text-[11px] font-medium text-[#C2410C] transition-colors hover:border-[#FF6B1A] hover:bg-[#FFE8D8]"
        >
          {chip.swatchHex && (
            <span
              className="h-2.5 w-2.5 rounded-full border border-black/15"
              style={{ backgroundColor: chip.swatchHex }}
              aria-hidden="true"
            />
          )}
          <span>{chip.label}</span>
          <X className="h-3 w-3" aria-hidden="true" />
        </button>
      ))}
      <button
        type="button"
        onClick={onReset}
        className="ml-1 text-[11px] font-medium text-[#6B7280] underline-offset-2 hover:text-[#FF6B1A] hover:underline"
      >
        Clear all
      </button>
    </div>
  )
}
