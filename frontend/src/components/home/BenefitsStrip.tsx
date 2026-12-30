import { Headset, RotateCcw, ShieldCheck, Tag, Truck } from 'lucide-react'
import { homepageService } from '../../services/homepage.service'
import type { TrustBenefit } from '../../data/mock/homepage.mock'

const iconMap: Record<TrustBenefit['iconName'], typeof ShieldCheck> = {
  shield: ShieldCheck,
  truck: Truck,
  headset: Headset,
  tag: Tag,
  'rotate-ccw': RotateCcw,
}

export function BenefitsStrip() {
  const benefits = homepageService.getBenefits()

  return (
    <section aria-label="Store benefits" className="mt-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {benefits.map((item) => {
          const Icon = iconMap[item.iconName]
          return (
            <div
              key={item.id}
              className="flex items-center gap-3 rounded-xl border border-[#E5E7EB] bg-white px-4 py-3 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EFF3F9] text-[#152C5B]">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-[#1F242D] sm:text-[13px]">
                  {item.title}
                </p>
                <p className="truncate text-[11px] text-[#6B7280]">{item.subtitle}</p>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
