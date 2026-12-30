import { useMemo, useState } from 'react'
import { Check, Search } from 'lucide-react'

interface BrandFilterProps {
  selected: string[]
  counts: Record<string, number>
  onToggle: (brand: string) => void
}

export function BrandFilter({ selected, counts, onToggle }: BrandFilterProps) {
  const [search, setSearch] = useState('')
  const [showAll, setShowAll] = useState(false)

  const sortedBrands = useMemo(() => {
    const entries = Object.entries(counts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    const q = search.trim().toLowerCase()
    if (!q) return entries
    return entries.filter(([brand]) => brand.toLowerCase().includes(q))
  }, [counts, search])

  const visibleBrands =
    showAll || search.trim().length > 0 ? sortedBrands : sortedBrands.slice(0, 6)

  return (
    <div className="space-y-2.5">
      <div className="relative">
        <Search
          className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#9CA3AF]"
          aria-hidden="true"
        />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search brands..."
          aria-label="Search brands"
          className="h-8 w-full rounded-md border border-[#E5E7EB] bg-[#F9FAFB] pr-2.5 pl-8 text-xs text-[#1F242D] placeholder:text-[#9CA3AF] focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
        />
      </div>

      {visibleBrands.length === 0 ? (
        <p className="py-1 text-xs text-[#9CA3AF]">No matching brands</p>
      ) : (
        <ul className="max-h-48 space-y-1 overflow-y-auto pr-0.5">
          {visibleBrands.map(([brand, count]) => {
            const checked = selected.includes(brand)
            return (
              <li key={brand}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={checked}
                  onClick={() => onToggle(brand)}
                  className={`flex w-full items-center gap-2 rounded-md px-1.5 py-1.5 text-left text-xs transition-colors ${
                    checked
                      ? 'bg-[#FFF4EC] font-medium text-[#1F242D]'
                      : 'text-[#374151] hover:bg-[#F8FAFC]'
                  }`}
                >
                  <span
                    className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                      checked
                        ? 'border-[#FF6B1A] bg-[#FF6B1A] text-white'
                        : 'border-[#D1D5DB] bg-white'
                    }`}
                  >
                    {checked && <Check className="h-3 w-3 stroke-[3]" />}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{brand}</span>
                  <span
                    className={`shrink-0 text-[11px] ${
                      checked ? 'font-medium text-[#FF6B1A]' : 'text-[#9CA3AF]'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}

      {search.trim().length === 0 && sortedBrands.length > 6 && (
        <button
          type="button"
          onClick={() => setShowAll((prev) => !prev)}
          className="text-[11px] font-medium text-[#FF6B1A] hover:underline"
        >
          {showAll ? 'Show less' : `Show all (${sortedBrands.length})`}
        </button>
      )}
    </div>
  )
}
