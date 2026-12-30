import { ShoppingCart, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import type { MockProduct } from '../../data/mock/products.mock'
import { useCartStore } from '../../stores/cart.store'
import { formatCompactCount, formatNaira } from '../../utils/currency'
import { Badge } from '../common/Badge'
import { ImageWithFallback } from '../common/ImageWithFallback'

interface CompactProductCardProps {
  product: MockProduct
}

export function CompactProductCard({ product }: CompactProductCardProps) {
  const addItem = useCartStore((state) => state.addItem)

  const handleQuickAdd = () => {
    addItem(product, 1, { openDrawer: true })
    toast.success(`${product.name} added to cart`)
  }

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-[#EAECF0] bg-white p-2.5 transition-all hover:border-[#FFC5A0] hover:shadow-md">
      <Link
        to={`/products/${product.slug}`}
        className="relative mb-2 block aspect-square overflow-hidden rounded-lg bg-white"
      >
        {product.discount > 0 && (
          <Badge
            variant="discount"
            className="absolute top-1.5 left-1.5 z-10 rounded px-1.5 py-0.5 text-[10px]"
          >
            -{product.discount}%
          </Badge>
        )}
        <ImageWithFallback
          src={product.image}
          alt={product.name}
          className="h-full w-full object-contain p-1.5 transition-transform duration-300 group-hover:scale-105"
        />
      </Link>

      <div className="flex flex-1 flex-col">
        <Link to={`/products/${product.slug}`} className="block">
          <h3 className="line-clamp-1 text-[12.5px] font-bold text-[#1F242D] group-hover:text-[#FF6B1A]">
            {product.name}
          </h3>
          <p className="line-clamp-1 text-[11px] text-[#6B7280]">{product.subtitle}</p>
        </Link>

        <div className="mt-1 flex items-center gap-1 text-[11px]">
          <Star className="h-3 w-3 fill-[#F59E0B] text-[#F59E0B]" aria-hidden="true" />
          <span className="font-semibold text-[#1F242D]">{product.rating}</span>
          <span className="text-[#9CA3AF]">
            ({formatCompactCount(product.reviewCount)})
          </span>
        </div>

        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <div className="min-w-0">
            <p className="text-[13.5px] font-extrabold text-[#FF6B1A]">
              {formatNaira(product.price)}
            </p>
            {product.originalPrice > product.price && (
              <p className="text-[10px] text-[#9CA3AF] line-through">
                {formatNaira(product.originalPrice)}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={handleQuickAdd}
            aria-label={`Add ${product.name} to cart`}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FF6B1A] text-white transition-colors hover:bg-[#E85A0D]"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </article>
  )
}
