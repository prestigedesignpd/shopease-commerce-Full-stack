import { Heart, Plus } from 'lucide-react'
import { brandAssets } from '../../assets'

export function ProductCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col overflow-hidden rounded-xl border border-[#EAECF0] bg-white p-3"
    >
      {/* Top Row: Discount badge placeholder + wishlist circle */}
      <div className="mb-2 flex items-center justify-between">
        <div className="h-5 w-12 animate-pulse rounded-full bg-[#E5E7EB]" />
        <div className="flex h-7 w-7 animate-pulse items-center justify-center rounded-full bg-[#F1F5F9]">
          <Heart className="h-3.5 w-3.5 text-[#CBD5E1]" />
        </div>
      </div>

      {/* Centered Logo Placeholder */}
      <div className="flex aspect-square items-center justify-center py-3">
        <img
          src={brandAssets.logoIcon}
          alt=""
          className="h-24 w-24 animate-pulse object-contain opacity-30 sm:h-28 sm:w-28"
        />
      </div>

      {/* Text & Price Skeleton Lines */}
      <div className="mt-2 space-y-2">
        <div className="h-3 w-full animate-pulse rounded-full bg-[#E5E7EB]" />
        <div className="h-3 w-4/5 animate-pulse rounded-full bg-[#E5E7EB]" />
        <div className="h-2.5 w-3/5 animate-pulse rounded-full bg-[#E5E7EB]" />
        <div className="h-2.5 w-2/5 animate-pulse rounded-full bg-[#E5E7EB]" />
      </div>

      {/* Bottom Row: Price pill + Quick-add plus button */}
      <div className="mt-3 flex items-center justify-between">
        <div className="h-5 w-16 animate-pulse rounded-full bg-[#E5E7EB]" />
        <div className="flex h-8 w-8 animate-pulse items-center justify-center rounded-lg bg-[#E5E7EB]">
          <Plus className="h-4 w-4 text-white" />
        </div>
      </div>
    </div>
  )
}

export function ProductGridSkeleton({
  count = 6,
  layout = 'row',
}: {
  count?: number
  layout?: 'row' | 'grid'
}) {
  if (layout === 'row') {
    return (
      <div
        role="status"
        aria-label="Loading products"
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6"
      >
        {Array.from({ length: count }).map((_, idx) => (
          <ProductCardSkeleton key={idx} />
        ))}
      </div>
    )
  }

  return (
    <div
      role="status"
      aria-label="Loading products"
      className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <ProductCardSkeleton key={idx} />
      ))}
    </div>
  )
}
