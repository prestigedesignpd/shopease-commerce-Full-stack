import { Check } from 'lucide-react'
import { FILTER_COLOR_SWATCHES } from './types'

interface ColorSwatchFilterProps {
  selected: string[]
  counts: Record<string, number>
  onToggle: (colorName: string) => void
}

export function ColorSwatchFilter({
  selected,
  counts,
  onToggle,
}: ColorSwatchFilterProps) {
  return (
    <div>
      <div className="grid grid-cols-4 gap-2">
        {FILTER_COLOR_SWATCHES.map((swatch) => {
          const isActive = selected.includes(swatch.name)
          const count = counts[swatch.name] ?? 0
          return (
            <button
              key={swatch.name}
              type="button"
              onClick={() => onToggle(swatch.name)}
              aria-pressed={isActive}
              aria-label={`Filter by ${swatch.name}${count > 0 ? ` (${count} products)` : ''}`}
              title={`${swatch.name}${count > 0 ? ` (${count})` : ''}`}
              className="group flex flex-col items-center gap-1"
            >
              <span
                className={`relative inline-flex h-7 w-7 items-center justify-center rounded-full border transition-all ${
                  isActive
                    ? 'scale-105 border-[#FF6B1A] ring-2 ring-[#FF6B1A]/35 ring-offset-1'
                    : swatch.isLight
                      ? 'border-[#D1D5DB] group-hover:border-[#6B7280]'
                      : 'border-black/10 group-hover:scale-105'
                }`}
                style={{ backgroundColor: swatch.hex }}
              >
                {isActive && (
                  <Check
                    className={`h-3.5 w-3.5 stroke-[3] ${
                      swatch.isLight ? 'text-[#111827]' : 'text-white'
                    }`}
                  />
                )}
              </span>
              <span
                className={`max-w-full truncate text-[10px] leading-none ${
                  isActive
                    ? 'font-semibold text-[#FF6B1A]'
                    : 'font-normal text-[#6B7280] group-hover:text-[#1F242D]'
                }`}
              >
                {swatch.name}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
