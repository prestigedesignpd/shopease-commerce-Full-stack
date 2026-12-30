import type { ReactNode } from 'react'

type BadgeVariant = 'discount' | 'source-china' | 'source-nigeria' | 'promo' | 'neutral'

interface BadgeProps {
  children: ReactNode
  variant?: BadgeVariant
  className?: string
}

const variantClasses: Record<BadgeVariant, string> = {
  discount: 'bg-[#E53935] text-white font-bold',
  'source-china': 'bg-[#FFF4EC] text-[#C24405] border border-[#FFC5A0]',
  'source-nigeria': 'bg-[#ECFDF5] text-[#15803D] border border-[#A7F3D0]',
  promo: 'bg-[#FF6B1A] text-white font-semibold',
  neutral: 'bg-[#F3F4F6] text-[#374151]',
}

export function Badge({ children, variant = 'neutral', className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] leading-tight whitespace-nowrap ${variantClasses[variant]} ${className}`}
    >
      {children}
    </span>
  )
}
