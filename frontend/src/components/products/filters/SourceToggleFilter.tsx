interface SourceToggleFilterProps {
  value: 'ALL' | 'CHINA' | 'NIGERIA'
  onChange: (next: 'ALL' | 'CHINA' | 'NIGERIA') => void
}

function NigeriaFlag() {
  return (
    <svg
      className="h-2.5 w-3.5 shrink-0 rounded-[1.5px] ring-1 ring-black/10"
      viewBox="0 0 3 2"
      aria-hidden="true"
    >
      <rect width="1" height="2" x="0" fill="#008751" />
      <rect width="1" height="2" x="1" fill="#FFFFFF" />
      <rect width="1" height="2" x="2" fill="#008751" />
    </svg>
  )
}

function ChinaFlag() {
  return (
    <svg
      className="h-2.5 w-3.5 shrink-0 rounded-[1.5px] ring-1 ring-black/10"
      viewBox="0 0 30 20"
      aria-hidden="true"
    >
      <rect width="30" height="20" fill="#DE2910" />
      <polygon
        fill="#FFDE00"
        points="5,2 6.1,5.4 9.7,5.4 6.8,7.5 7.9,10.9 5,8.8 2.1,10.9 3.2,7.5 0.3,5.4 3.9,5.4"
      />
      <circle cx="11.5" cy="3.2" r="0.9" fill="#FFDE00" />
      <circle cx="13.2" cy="5.2" r="0.9" fill="#FFDE00" />
      <circle cx="13.2" cy="7.8" r="0.9" fill="#FFDE00" />
      <circle cx="11.5" cy="9.8" r="0.9" fill="#FFDE00" />
    </svg>
  )
}

const sourceChoices: Array<{
  value: 'ALL' | 'NIGERIA' | 'CHINA'
  label: string
  meta: string
}> = [
  { value: 'ALL', label: 'All Sources', meta: 'NG & CN' },
  { value: 'NIGERIA', label: 'Nigeria Stock', meta: '1–4 days' },
  { value: 'CHINA', label: 'China Import', meta: '7–21 days' },
]

export function SourceToggleFilter({ value, onChange }: SourceToggleFilterProps) {
  return (
    <div className="space-y-1.5" role="radiogroup" aria-label="Product source and delivery">
      {sourceChoices.map((opt) => {
        const active = value === opt.value
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(opt.value)}
            className={`flex w-full items-center justify-between rounded-md border px-2.5 py-2 text-left text-xs transition-colors ${
              active
                ? 'border-[#FF6B1A] bg-[#FFF4EC] font-medium text-[#1F242D]'
                : 'border-[#E5E7EB] bg-white text-[#374151] hover:border-[#D1D5DB] hover:bg-[#F8FAFC]'
            }`}
          >
            <span className="inline-flex items-center gap-2">
              {opt.value === 'NIGERIA' && <NigeriaFlag />}
              {opt.value === 'CHINA' && <ChinaFlag />}
              <span>{opt.label}</span>
            </span>
            <span
              className={`text-[10.5px] ${
                active ? 'font-medium text-[#FF6B1A]' : 'text-[#9CA3AF]'
              }`}
            >
              {opt.meta}
            </span>
          </button>
        )
      })}
    </div>
  )
}
