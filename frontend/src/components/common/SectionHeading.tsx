import type { ReactNode } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

interface SectionHeadingProps {
  icon?: ReactNode
  title: string
  subtitle?: string
  actionLabel?: string
  actionTo?: string
  rightSlot?: ReactNode
  dark?: boolean
}

export function SectionHeading({
  title,
  subtitle,
  actionLabel = 'See All',
  actionTo,
  rightSlot,
  dark = false,
}: SectionHeadingProps) {
  return (
    <div className="mb-4 flex min-h-[44px] flex-wrap items-center justify-between gap-3 py-0.5">
      <div className="flex flex-wrap items-baseline gap-2.5">
        <h2
          className={`font-[family-name:var(--font-heading)] text-lg leading-snug font-semibold tracking-[0.01em] sm:text-[21px] ${
            dark ? 'text-white' : 'text-[#1F242D]'
          }`}
        >
          {title}
        </h2>
        {subtitle && (
          <p
            className={`text-xs font-medium sm:text-sm ${
              dark ? 'text-white/80' : 'text-[#6B7280]'
            }`}
          >
            {subtitle}
          </p>
        )}
      </div>

      <div className="flex items-center gap-3">
        {rightSlot}
        {actionTo && (
          <Link
            to={actionTo}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-medium tracking-wide transition-all sm:text-xs ${
              dark
                ? 'border border-white/30 bg-white/15 text-white backdrop-blur-xs hover:bg-white hover:text-[#1F242D]'
                : 'border border-[#E5E7EB] bg-white text-[#1F242D] shadow-2xs hover:border-[#FF6B1A] hover:bg-[#FF6B1A] hover:text-white'
            }`}
          >
            <span>{actionLabel}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>
    </div>
  )
}
