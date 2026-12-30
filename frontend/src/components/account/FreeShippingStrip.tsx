import { ArrowRight, Truck } from 'lucide-react'
import { Link } from 'react-router-dom'

export function FreeShippingStrip() {
  return (
    <div className="mt-5 flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#FFE4D1] bg-gradient-to-r from-[#FFF4EC] via-[#FFF8F3] to-[#F3F4FA] px-5 py-4 sm:flex-row sm:items-center sm:px-6">
      <div className="flex items-center gap-4">
        <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FF6B1A] text-white shadow-xs">
          <Truck className="h-6 w-6" aria-hidden="true" />
        </span>
        <div>
          <p className="text-sm font-extrabold text-[#151B26] sm:text-base">
            Free Shipping on orders over ₦30,000
          </p>
          <p className="text-xs text-[#4B5563]">
            Shop more and enjoy free delivery across Nigeria!
          </p>
        </div>
      </div>

      <Link
        to="/products"
        className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-[#FF6B1A] px-5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#E85A0D]"
      >
        <span>Start Shopping</span>
        <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </div>
  )
}
