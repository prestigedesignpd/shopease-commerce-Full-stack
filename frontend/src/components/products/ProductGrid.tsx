import type { MockProduct } from '../../data/mock/products.mock'
import { ProductCard } from './ProductCard'

interface ProductGridProps {
  products: readonly MockProduct[]
  showRating?: boolean
  showCartIcon?: boolean
  layout?: 'grid' | 'row'
}

export function ProductGrid({
  products,
  showRating = false,
  showCartIcon = false,
  layout = 'grid',
}: ProductGridProps) {
  if (products.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-[#D1D5DB] bg-white px-6 py-12 text-center">
        <p className="text-sm font-semibold text-[#1F242D]">No products found</p>
        <p className="mt-1 text-xs text-[#6B7280]">
          Try clearing your search or choosing another category.
        </p>
      </div>
    )
  }

  if (layout === 'row') {
    return (
      <div className="no-scrollbar flex snap-x snap-mandatory gap-2 overflow-x-auto pb-1 sm:gap-2.5 lg:grid lg:grid-cols-6 lg:overflow-x-visible">
        {products.map((product) => (
          <div
            key={product.id}
            className="flex w-[45%] shrink-0 snap-start flex-col sm:w-[30%] md:w-[23%] lg:w-auto"
          >
            <ProductCard
              product={product}
              showRating={showRating}
              showCartIcon={showCartIcon}
            />
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-2.5 md:grid-cols-4 lg:grid-cols-6">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          showRating={showRating}
          showCartIcon={showCartIcon}
        />
      ))}
    </div>
  )
}
