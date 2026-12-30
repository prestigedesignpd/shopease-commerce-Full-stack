import { ArrowRight, Plane, Ship, Truck } from 'lucide-react'
import { Link } from 'react-router-dom'

export function ShippingBanner() {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#0F1E46] via-[#1B3168] to-[#FF6B1A] px-5 py-5 text-white shadow-sm sm:px-7 sm:py-6">
      {/* Subtle geometric glow accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 right-16 h-48 w-48 rounded-full bg-white/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 -left-8 h-44 w-44 rounded-full bg-[#FF6B1A]/30 blur-2xl"
      />

      <div className="relative z-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-4 sm:items-center">
          <div className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/10 backdrop-blur-xs sm:flex">
            <Truck className="h-7 w-7 text-white" strokeWidth={1.8} aria-hidden="true" />
          </div>

          <div>
            <div className="mb-1.5 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/15 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-white uppercase backdrop-blur-xs">
                <Plane className="h-3 w-3" aria-hidden="true" />
                Air &amp; Sea Cargo
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FFE047] px-2.5 py-0.5 text-[10px] font-extrabold text-[#0F1E46]">
                7–21 Days
              </span>
            </div>

            <h2 className="font-[family-name:var(--font-heading)] text-lg leading-snug font-extrabold tracking-tight text-white sm:text-2xl">
              Fast &amp; Reliable Shipping —{' '}
              <span className="text-[#FFE047]">China to Nigeria</span>
            </h2>
            <p className="mt-1 text-xs font-medium text-white/85 sm:text-sm">
              Consolidated cross-border delivery tracked right to your doorstep.
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          <Link
            to="/deals"
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-white px-5 text-xs font-extrabold text-[#0F1E46] shadow-md transition-all hover:bg-[#FFE047] hover:text-[#0F1E46]"
          >
            <span>Shop Deals</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <span className="hidden items-center gap-1.5 rounded-xl border border-white/20 bg-black/20 px-3 py-2 text-[11px] font-semibold text-white/90 lg:inline-flex">
            <Ship className="h-3.5 w-3.5 text-[#93C5FD]" aria-hidden="true" />
            NG &amp; CN Stock
          </span>
        </div>
      </div>
    </div>
  )
}
