import { useRef } from 'react'
import { ChevronLeft, ChevronRight, Zap } from 'lucide-react'
import { productService } from '../../services/product.service'
import { CountdownTimer } from '../common/CountdownTimer'
import { SectionHeading } from '../common/SectionHeading'
import { ProductCard } from '../products/ProductCard'

export function FlashDealsSection() {
  const deals = productService.getFlashDeals(6)
  const scrollerRef = useRef<HTMLDivElement>(null)

  const scrollByAmount = (direction: 'left' | 'right') => {
    if (!scrollerRef.current) return
    const delta = direction === 'left' ? -320 : 320
    scrollerRef.current.scrollBy({ left: delta, behavior: 'smooth' })
  }

  return (
    <section
      aria-label="Flash Deals"
      className="mt-6 rounded-2xl bg-gradient-to-r from-[#C2410C] to-[#EA580C] p-3.5 shadow-sm sm:p-5"
    >
      <SectionHeading
        dark
        icon={<Zap className="h-5 w-5 fill-[#FFE047] text-[#FFE047]" aria-hidden="true" />}
        title="Flash Deals"
        actionLabel="See All"
        actionTo="/deals"
        rightSlot={<CountdownTimer initialSeconds={45932} />}
      />

      <div className="relative">
        <button
          type="button"
          onClick={() => scrollByAmount('left')}
          aria-label="Scroll flash deals left"
          className="absolute top-1/2 -left-3 z-20 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#1F242D] shadow-md transition-colors hover:border-[#FF6B1A] hover:text-[#FF6B1A] lg:inline-flex"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <div
          ref={scrollerRef}
          className="no-scrollbar flex snap-x snap-mandatory gap-2 overflow-x-auto pb-1 sm:gap-2.5 lg:grid lg:grid-cols-6 lg:overflow-x-visible"
        >
          {deals.map((product) => (
            <div
              key={product.id}
              className="flex w-[46%] shrink-0 snap-start flex-col sm:w-[31%] md:w-[23%] lg:w-auto"
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => scrollByAmount('right')}
          aria-label="Scroll flash deals right"
          className="absolute top-1/2 -right-3 z-20 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#1F242D] shadow-md transition-colors hover:border-[#FF6B1A] hover:text-[#FF6B1A] lg:inline-flex"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </section>
  )
}
