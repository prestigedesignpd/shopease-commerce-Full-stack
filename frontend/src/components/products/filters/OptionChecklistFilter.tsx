import { Check, Star } from 'lucide-react'

interface ChecklistOption {
  value: string
  label: string
  count?: number
  stars?: number
}

interface OptionChecklistFilterProps {
  options: readonly ChecklistOption[]
  selected: string[]
  mode?: 'checkbox' | 'radio'
  onToggle: (value: string) => void
  maxHeightClass?: string
}

function StarsRow({ filled }: { filled: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((idx) => (
        <Star
          key={idx}
          className={`h-3 w-3 ${
            idx <= filled
              ? 'fill-[#F59E0B] text-[#F59E0B]'
              : 'fill-[#E5E7EB] text-[#D1D5DB]'
          }`}
        />
      ))}
    </span>
  )
}

export function OptionChecklistFilter({
  options,
  selected,
  mode = 'checkbox',
  onToggle,
  maxHeightClass = '',
}: OptionChecklistFilterProps) {
  return (
    <ul className={`space-y-1 ${maxHeightClass ? `${maxHeightClass} overflow-y-auto pr-0.5` : ''}`}>
      {options.map((opt) => {
        const active = selected.includes(opt.value)
        return (
          <li key={opt.value}>
            <button
              type="button"
              role={mode === 'radio' ? 'radio' : 'checkbox'}
              aria-checked={active}
              onClick={() => onToggle(opt.value)}
              className={`flex w-full items-center gap-2 rounded-md px-1.5 py-1.5 text-left text-xs transition-colors ${
                active
                  ? 'bg-[#FFF4EC] font-medium text-[#1F242D]'
                  : 'text-[#374151] hover:bg-[#F8FAFC]'
              }`}
            >
              {mode === 'checkbox' ? (
                <span
                  className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                    active
                      ? 'border-[#FF6B1A] bg-[#FF6B1A] text-white'
                      : 'border-[#D1D5DB] bg-white'
                  }`}
                >
                  {active && <Check className="h-3 w-3 stroke-[3]" />}
                </span>
              ) : (
                <span
                  className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors ${
                    active ? 'border-[#FF6B1A] bg-white' : 'border-[#D1D5DB] bg-white'
                  }`}
                >
                  {active && <span className="h-2 w-2 rounded-full bg-[#FF6B1A]" />}
                </span>
              )}

              <span className="flex min-w-0 flex-1 items-center gap-1.5">
                {opt.stars !== undefined && opt.stars > 0 && <StarsRow filled={opt.stars} />}
                <span className="truncate">{opt.label}</span>
              </span>

              {opt.count !== undefined && (
                <span
                  className={`shrink-0 text-[11px] ${
                    active ? 'font-medium text-[#FF6B1A]' : 'text-[#9CA3AF]'
                  }`}
                >
                  {opt.count}
                </span>
              )}
            </button>
          </li>
        )
      })}
    </ul>
  )
}
