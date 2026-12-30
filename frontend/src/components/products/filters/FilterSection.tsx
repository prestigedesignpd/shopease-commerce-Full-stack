import { useState, type ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'

interface FilterSectionProps {
  title: string
  activeCount?: number
  defaultOpen?: boolean
  onClear?: () => void
  children: ReactNode
}

export function FilterSection({
  title,
  activeCount = 0,
  defaultOpen = true,
  onClear,
  children,
}: FilterSectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen)

  return (
    <section className="border-t border-[#F1F5F9] py-3.5 first:border-t-0 first:pt-0">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          className="group flex flex-1 items-center gap-1.5 text-left"
        >
          <span className="text-[12.5px] font-semibold text-[#1F242D] transition-colors group-hover:text-[#FF6B1A]">
            {title}
          </span>
          {activeCount > 0 && (
            <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#FFF4EC] px-1 text-[10px] font-semibold text-[#FF6B1A]">
              {activeCount}
            </span>
          )}
          <ChevronDown
            className={`ml-auto h-3.5 w-3.5 text-[#9CA3AF] transition-transform duration-200 ${
              isOpen ? 'rotate-180 text-[#4B5563]' : ''
            }`}
          />
        </button>

        {activeCount > 0 && onClear && (
          <button
            type="button"
            onClick={onClear}
            className="shrink-0 text-[11px] font-medium text-[#6B7280] transition-colors hover:text-[#FF6B1A]"
          >
            Clear
          </button>
        )}
      </div>

      {isOpen && <div className="mt-2.5">{children}</div>}
    </section>
  )
}
