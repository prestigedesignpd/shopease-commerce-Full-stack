import { Heart, Plus, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import type { MockProduct } from '../../data/mock/products.mock'
import { useCartStore } from '../../stores/cart.store'
import { useWishlistStore } from '../../stores/wishlist.store'
import { formatCompactCount, formatNaira } from '../../utils/currency'
import { Badge } from '../common/Badge'
import { ImageWithFallback } from '../common/ImageWithFallback'

interface ProductCardProps {
  product: MockProduct
  showRating?: boolean
  showCartIcon?: boolean
  hideBorder?: boolean
}

export function ProductCard({
  product,
  showRating = true,
  hideBorder = false,
}: ProductCardProps) {
  const addItem = useCartStore((state) => state.addItem)
  const isWishlisted = useWishlistStore((state) => state.productIds.includes(product.id))
  const toggleWishlist = useWishlistStore((state) => state.toggleItem)

  const handleQuickAdd = () => {
    addItem(product, 1, { openDrawer: true })
    toast.success(`${product.name} added to cart`)
  }

  const handleToggleWishlist = () => {
    toggleWishlist(product.id)
    toast.success(
      isWishlisted
        ? `Removed ${product.name} from wishlist`
        : `Saved ${product.name} to wishlist`
    )
  }

  return (
    <article
      className={`group flex h-full flex-col overflow-hidden rounded-xl bg-white p-2 transition-all duration-200 sm:p-2.5 ${
        hideBorder
          ? 'hover:shadow-md'
          : 'border border-[#EAECF0] hover:border-[#FFC5A0] hover:shadow-md'
      }`}
    >
      {/* Clean square image well */}
      <div className="relative mb-1.5 aspect-square overflow-hidden rounded-lg bg-white sm:mb-2">
        {product.discount > 0 && (
          <Badge
            variant="discount"
            className="absolute top-1.5 left-1.5 z-10 rounded px-1.5 py-0.5 text-[10px]"
          >
            -{product.discount}%
          </Badge>
        )}

        <button
          type="button"
          onClick={handleToggleWishlist}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className="absolute top-1.5 right-1.5 z-10 inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-[#6B7280] shadow-xs ring-1 ring-[#EAECF0] transition-colors hover:text-[#E53935]"
        >
          <Heart
            className={`h-3.5 w-3.5 ${isWishlisted ? 'fill-[#E53935] text-[#E53935]' : ''}`}
          />
        </button>

        <Link to={`/products/${product.slug}`} className="block h-full w-full">
          <ImageWithFallback
            src={product.image}
            alt={product.name}
            className="h-full w-full object-contain p-1.5 transition-transform duration-300 group-hover:scale-105"
          />
        </Link>
      </div>

      {/* Compact info block */}
      <div className="flex flex-1 flex-col">
        <Link to={`/products/${product.slug}`} className="block">
          <h3 className="line-clamp-1 text-[12.5px] font-bold text-[#1F242D] group-hover:text-[#FF6B1A]">
            {product.name}
          </h3>
          <p className="line-clamp-1 text-[11px] text-[#6B7280]">{product.subtitle}</p>
        </Link>

        {showRating && (
          <div className="mt-1 flex items-center justify-between gap-1 text-[11px]">
            <span className="inline-flex items-center gap-1">
              <Star
                className="h-3 w-3 shrink-0 fill-[#F59E0B] text-[#F59E0B]"
                aria-hidden="true"
              />
              <span className="font-semibold text-[#1F242D]">{product.rating}</span>
              <span className="text-[#9CA3AF]">
                ({formatCompactCount(product.reviewCount)})
              </span>
            </span>
            <span
              className="inline-flex shrink-0 items-center"
              title={
                product.source === 'NIGERIA'
                  ? 'Stocked in Nigeria (1–4 days)'
                  : 'Sourced from China (7–21 days)'
              }
              aria-label={
                product.source === 'NIGERIA'
                  ? 'Stocked in Nigeria'
                  : 'Sourced from China'
              }
            >
              {product.source === 'NIGERIA' ? (
                <svg
                  className="h-2.5 w-3.5 rounded-[1.5px] ring-1 ring-black/10"
                  viewBox="0 0 3 2"
                  aria-hidden="true"
                >
                  <rect width="1" height="2" x="0" fill="#008751" />
                  <rect width="1" height="2" x="1" fill="#FFFFFF" />
                  <rect width="1" height="2" x="2" fill="#008751" />
                </svg>
              ) : (
                <svg
                  className="h-2.5 w-3.5 rounded-[1.5px] ring-1 ring-black/10"
                  viewBox="0 0 30 20"
                  aria-hidden="true"
                >
                  <rect width="30" height="20" fill="#DE2910" />
                  <polygon
                    fill="#FFDE00"
                    points="5,2 6.1,5.4 9.7,5.4 6.8,7.5 7.9,10.9 5,8.8 2.1,10.9 3.2,7.5 0.3,5.4 3.9,5.4"
                  />
                  <circle cx="11.5" cy="3.2" r="0.9" fill="#FFDE00" />
                  <circle cx="13.2" cy="5.2" r="0.9" fill="#FFDE00" />
                  <circle cx="13.2" cy="7.8" r="0.9" fill="#FFDE00" />
                  <circle cx="11.5" cy="9.8" r="0.9" fill="#FFDE00" />
                </svg>
              )}
            </span>
          </div>
        )}

        {/* Flush bottom price + compact square cart button */}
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
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FF6B1A] text-white transition-colors hover:bg-[#E85A0D] active:scale-[0.97]"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
          </button>
        </div>
      </div>
    </article>
  )
}
