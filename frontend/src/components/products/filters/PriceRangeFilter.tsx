import { SUPPORTED_CURRENCIES, useCurrencyStore } from '../../../stores/currency.store'
import { formatNaira } from '../../../utils/currency'
import { priceRangeOptions } from './types'

interface PriceRangeFilterProps {
  priceRangeId: string
  customMinPrice: string
  customMaxPrice: string
  maxCatalogPrice: number
  onSelectPreset: (presetId: string) => void
  onChangeCustom: (min: string, max: string) => void
}

export function PriceRangeFilter({
  priceRangeId,
  customMinPrice,
  customMaxPrice,
  maxCatalogPrice,
  onSelectPreset,
  onChangeCustom,
}: PriceRangeFilterProps) {
  const currencyCode = useCurrencyStore((s) => s.currencyCode)
  const activeCurrency =
    SUPPORTED_CURRENCIES.find((c) => c.code === currencyCode) ?? SUPPORTED_CURRENCIES[0]

  const sliderMax = Math.max(50000, Math.ceil(maxCatalogPrice / 5000) * 5000)
  const activePreset = priceRangeOptions.find((o) => o.id === priceRangeId)
  const currentMax =
    priceRangeId === 'custom' && customMaxPrice !== ''
      ? Math.min(sliderMax, Math.max(0, Number(customMaxPrice)))
      : activePreset?.max !== undefined
        ? Math.min(sliderMax, activePreset.max)
        : sliderMax

  const presetLabel = (presetId: string, fallback: string) => {
    switch (presetId) {
      case 'under-5k':
        return `Under ${formatNaira(5000)}`
      case '5k-15k':
        return `${formatNaira(5000)} – ${formatNaira(15000)}`
      case '15k-50k':
        return `${formatNaira(15000)} – ${formatNaira(50000)}`
      case 'above-50k':
        return `${formatNaira(50000)}+`
      default:
        return fallback
    }
  }

  return (
    <div className="space-y-3">
      {/* Preset Chips */}
      <div className="flex flex-wrap gap-1.5">
        {priceRangeOptions.map((opt) => {
          const active = priceRangeId === opt.id
          return (
            <button
              key={opt.id}
              type="button"
              aria-pressed={active}
              onClick={() => onSelectPreset(opt.id)}
              className={`rounded-md border px-2 py-1 text-[11px] transition-colors ${
                active
                  ? 'border-[#FF6B1A] bg-[#FFF4EC] font-medium text-[#FF6B1A]'
                  : 'border-[#E5E7EB] bg-white font-normal text-[#4B5563] hover:border-[#D1D5DB] hover:bg-[#F8FAFC]'
              }`}
            >
              {presetLabel(opt.id, opt.label)}
            </button>
          )
        })}
      </div>

      {/* Max Price Slider */}
      <div className="space-y-1.5 pt-0.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-[#6B7280]">Max price</span>
          <span className="font-semibold text-[#1F242D]">
            {formatNaira(currentMax)}
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={sliderMax}
          step={1000}
          value={Number.isFinite(currentMax) ? currentMax : sliderMax}
          onChange={(e) => onChangeCustom(customMinPrice, e.target.value)}
          aria-label="Maximum price slider"
          className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-[#E5E7EB] accent-[#FF6B1A]"
        />
        <div className="flex items-center justify-between text-[10px] text-[#9CA3AF]">
          <span>{formatNaira(0)}</span>
          <span>{formatNaira(sliderMax)}</span>
        </div>
      </div>

      {/* Dual Min / Max Inputs (in base NGN) */}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label
            htmlFor="filter-price-min"
            className="mb-1 block text-[10.5px] text-[#6B7280]"
          >
            Min (NGN)
          </label>
          <input
            id="filter-price-min"
            type="number"
            min={0}
            inputMode="numeric"
            placeholder="0"
            value={customMinPrice}
            onChange={(e) => onChangeCustom(e.target.value, customMaxPrice)}
            className="h-8 w-full rounded-md border border-[#E5E7EB] bg-[#F9FAFB] px-2 text-xs text-[#1F242D] placeholder:text-[#9CA3AF] focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
          />
        </div>
        <div>
          <label
            htmlFor="filter-price-max"
            className="mb-1 block text-[10.5px] text-[#6B7280]"
          >
            Max (NGN)
          </label>
          <input
            id="filter-price-max"
            type="number"
            min={0}
            inputMode="numeric"
            placeholder={String(sliderMax)}
            value={customMaxPrice}
            onChange={(e) => onChangeCustom(customMinPrice, e.target.value)}
            className="h-8 w-full rounded-md border border-[#E5E7EB] bg-[#F9FAFB] px-2 text-xs text-[#1F242D] placeholder:text-[#9CA3AF] focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
          />
        </div>
      </div>
      {activeCurrency.code !== 'NGN' && (
        <p className="text-[10px] text-[#9CA3AF]">
          Inputs filter base NGN prices; labels show {activeCurrency.code}.
        </p>
      )}
    </div>
  )
}
