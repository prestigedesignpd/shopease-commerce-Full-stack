import { Headset, RotateCcw, ShieldCheck, Truck } from 'lucide-react'

const items = [
  {
    icon: ShieldCheck,
    title: 'Secure & Encrypted',
    subtitle: 'Your payment is safe',
  },
  {
    icon: Truck,
    title: 'Fast Shipping',
    subtitle: 'From China to Nigeria',
  },
  {
    icon: Headset,
    title: '24/7 Support',
    subtitle: "We're here to help",
  },
  {
    icon: RotateCcw,
    title: 'Easy Returns',
    subtitle: 'Hassle-free returns',
  },
] as const

export function TrustAssuranceStrip() {
  return (
    <div className="mt-8 rounded-2xl border border-[#EAECF0] bg-white px-4 py-4 sm:px-6">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {items.map((item) => {
          const Icon = item.icon
          return (
            <div key={item.title} className="flex items-center justify-center gap-3">
              <Icon className="h-5 w-5 shrink-0 text-[#152C5B]" aria-hidden="true" />
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-[#1F242D]">
                  {item.title}
                </p>
                <p className="truncate text-[11px] text-[#6B7280]">
                  {item.subtitle}
                </p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
