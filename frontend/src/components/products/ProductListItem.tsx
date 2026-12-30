import { Heart, ShoppingBag, Star, Truck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import type { MockProduct } from '../../data/mock/products.mock'
import { useCartStore } from '../../stores/cart.store'
import { useWishlistStore } from '../../stores/wishlist.store'
import { formatCompactCount, formatNaira } from '../../utils/currency'
import { Badge } from '../common/Badge'
import { ImageWithFallback } from '../common/ImageWithFallback'

interface ProductListItemProps {
  product: MockProduct
}

export function ProductListItem({ product }: ProductListItemProps) {
  const addItem = useCartStore((state) => state.addItem)
  const isWishlisted = useWishlistStore((state) => state.productIds.includes(product.id))
  const toggleWishlist = useWishlistStore((state) => state.toggleItem)

  const handleAddToCart = () => {
    addItem(product, 1, { openDrawer: true })
    toast.success(`${product.name} added to cart`)
  }

  return (
    <article className="group flex flex-col gap-3 rounded-xl border border-[#EAECF0] bg-white p-3 transition-all hover:border-[#FFC5A0] hover:shadow-md sm:flex-row sm:items-center">
      {/* Image */}
      <Link
        to={`/products/${product.slug}`}
        className="relative flex h-32 w-full shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white p-2 sm:h-28 sm:w-28"
      >
        {product.discount > 0 && (
          <Badge
            variant="discount"
            className="absolute top-1 left-1 z-10 rounded px-1.5 py-0.5 text-[10px]"
          >
            -{product.discount}%
          </Badge>
        )}
        <ImageWithFallback
          src={product.image}
          alt={product.name}
          className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
        />
      </Link>

      {/* Details */}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-medium text-[#6B7280]">
            {product.category}
          </span>
          <Badge
            variant={product.source === 'NIGERIA' ? 'source-nigeria' : 'source-china'}
            className="text-[10px]"
          >
            {product.source === 'NIGERIA' ? 'NG Stock' : 'China'}
          </Badge>
        </div>

        <Link to={`/products/${product.slug}`} className="mt-0.5 block">
          <h3 className="text-sm font-bold text-[#1F242D] group-hover:text-[#FF6B1A]">
            {product.name}
          </h3>
          <p className="text-xs text-[#6B7280]">{product.subtitle}</p>
        </Link>

        <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1">
            <Star className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]" />
            <span className="font-semibold text-[#1F242D]">{product.rating}</span>
            <span className="text-[#9CA3AF]">
              ({formatCompactCount(product.reviewCount)})
            </span>
          </span>
          <span className="inline-flex items-center gap-1 text-[#6B7280]">
            <Truck className="h-3.5 w-3.5 text-[#FF6B1A]" />
            <span>Est. {product.deliveryEstimate}</span>
          </span>
        </div>
      </div>

      {/* Price & Actions */}
      <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[#F3F4F6] pt-3 sm:w-44 sm:flex-col sm:items-end sm:border-t-0 sm:border-l sm:pt-0 sm:pl-4">
        <div className="sm:text-right">
          <p className="text-base font-extrabold text-[#FF6B1A]">
            {formatNaira(product.price)}
          </p>
          {product.originalPrice > product.price && (
            <p className="text-xs text-[#9CA3AF] line-through">
              {formatNaira(product.originalPrice)}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 sm:w-full">
          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E5E7EB] text-[#6B7280] hover:border-[#E53935] hover:text-[#E53935]"
          >
            <Heart
              className={`h-4 w-4 ${isWishlisted ? 'fill-[#E53935] text-[#E53935]' : ''}`}
            />
          </button>
          <button
            type="button"
            onClick={handleAddToCart}
            className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#FF6B1A] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#E85A0D]"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>Add to Cart</span>
          </button>
        </div>
      </div>
    </article>
  )
}
