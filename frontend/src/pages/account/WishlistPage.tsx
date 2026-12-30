import { useState } from 'react'
import {
  Heart,
  Minus,
  Plus,
  ShoppingCart,
  Star,
  Trash2,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { Badge } from '../../components/common/Badge'
import { ImageWithFallback } from '../../components/common/ImageWithFallback'
import { mockProducts } from '../../data/mock/products.mock'
import { useCartStore } from '../../stores/cart.store'
import { useWishlistStore } from '../../stores/wishlist.store'
import { formatCompactCount, formatNaira } from '../../utils/currency'

export function WishlistPage() {
  const productIds = useWishlistStore((state) => state.productIds)
  const removeItem = useWishlistStore((state) => state.removeItem)
  const clearWishlist = useWishlistStore((state) => state.clearWishlist)
  const addItem = useCartStore((state) => state.addItem)

  const [quantities, setQuantities] = useState<Record<string, number>>({})

  const savedProducts = productIds
    .map((id) => mockProducts.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))

  const getQty = (id: string) => quantities[id] ?? 1
  const setQty = (id: string, next: number) => {
    setQuantities((prev) => ({ ...prev, [id]: Math.max(1, next) }))
  }

  return (
    <div>
      {/* Header Row */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#F1F5F9] pb-3">
        <div className="flex items-baseline gap-2.5">
          <h1 className="text-lg font-semibold tracking-tight text-[#151B26]">
            My Wishlist
          </h1>
          <span className="text-xs text-[#6B7280]">
            ({savedProducts.length} {savedProducts.length === 1 ? 'item' : 'items'})
          </span>
        </div>

        {savedProducts.length > 0 && (
          <button
            type="button"
            onClick={() => {
              clearWishlist()
              toast.success('Wishlist cleared')
            }}
            className="inline-flex h-8 items-center gap-1.5 rounded-sm border border-[#D1D5DB] bg-white px-3 text-xs font-medium text-[#374151] transition-colors hover:border-[#DC2626] hover:text-[#DC2626]"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear Wishlist</span>
          </button>
        )}
      </div>

      {/* Main Content — full width */}
      {savedProducts.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-md border border-dashed border-[#D1D5DB] bg-white p-12 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#FEF2F2] text-[#EF4444]">
            <Heart className="h-7 w-7" />
          </span>
          <h2 className="mt-4 text-base font-semibold text-[#151B26]">
            Your wishlist is empty
          </h2>
          <p className="mt-1 max-w-sm text-xs text-[#6B7280]">
            Tap the heart icon on any product to save it here and buy later.
          </p>
          <Link
            to="/products"
            className="mt-5 inline-flex h-9 items-center justify-center rounded-sm bg-[#FF6B1A] px-5 text-xs font-semibold text-white hover:bg-[#E85A0D]"
          >
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {savedProducts.map((product) => {
            const qty = getQty(product.id)
            return (
              <article
                key={product.id}
                className="flex flex-col rounded-md border border-[#EAECF0] bg-white p-2.5 transition-all hover:border-[#FFC5A0] hover:shadow-sm"
              >
                {/* Compact Image */}
                <div className="relative mb-2 aspect-[4/3] overflow-hidden rounded-sm bg-white">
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
                    onClick={() => {
                      removeItem(product.id)
                      toast.success(`Removed ${product.name} from wishlist`)
                    }}
                    aria-label={`Remove ${product.name} from wishlist`}
                    className="absolute top-1.5 right-1.5 z-10 inline-flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#EF4444] shadow-xs ring-1 ring-[#EAECF0] hover:bg-[#FEF2F2]"
                  >
                    <Heart className="h-3.5 w-3.5 fill-[#EF4444]" />
                  </button>
                  <Link
                    to={`/products/${product.slug}`}
                    className="flex h-full w-full items-center justify-center p-1.5"
                  >
                    <ImageWithFallback
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-contain"
                    />
                  </Link>
                </div>

                {/* Info */}
                <Link to={`/products/${product.slug}`} className="block">
                  <h2 className="line-clamp-1 text-xs font-semibold text-[#151B26] hover:text-[#FF6B1A]">
                    {product.name}
                  </h2>
                </Link>

                <div className="mt-1 flex items-center gap-1 text-[10.5px]">
                  <Star className="h-3 w-3 fill-[#F59E0B] text-[#F59E0B]" />
                  <span className="font-medium text-[#1F242D]">{product.rating}</span>
                  <span className="text-[#9CA3AF]">
                    ({formatCompactCount(product.reviewCount)})
                  </span>
                </div>

                <div className="mt-1.5 flex items-baseline gap-1.5">
                  <span className="text-sm font-bold text-[#FF6B1A]">
                    {formatNaira(product.price)}
                  </span>
                  {product.originalPrice > product.price && (
                    <span className="text-[10.5px] text-[#9CA3AF] line-through">
                      {formatNaira(product.originalPrice)}
                    </span>
                  )}
                </div>

                {/* Qty + Stock row */}
                <div className="mt-2 flex items-center justify-between gap-1.5">
                  <span className="text-[10.5px] font-medium text-[#15803D]">
                    In Stock
                  </span>
                  <div className="inline-flex items-center rounded-sm border border-[#E5E7EB]">
                    <button
                      type="button"
                      onClick={() => setQty(product.id, qty - 1)}
                      aria-label="Decrease quantity"
                      className="inline-flex h-6 w-6 items-center justify-center text-[#374151] hover:bg-[#F5F6F8]"
                    >
                      <Minus className="h-2.5 w-2.5" />
                    </button>
                    <span className="w-6 text-center text-[11px] font-semibold">{qty}</span>
                    <button
                      type="button"
                      onClick={() => setQty(product.id, qty + 1)}
                      aria-label="Increase quantity"
                      className="inline-flex h-6 w-6 items-center justify-center text-[#374151] hover:bg-[#F5F6F8]"
                    >
                      <Plus className="h-2.5 w-2.5" />
                    </button>
                  </div>
                </div>

                {/* Compact single-row Actions */}
                <div className="mt-auto flex items-center gap-1.5 pt-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      addItem(product, qty, { openDrawer: true })
                      toast.success(`${qty} × ${product.name} added to cart`)
                    }}
                    className="inline-flex h-8 flex-1 items-center justify-center gap-1 rounded-sm bg-[#FF6B1A] text-[11px] font-semibold text-white transition-colors hover:bg-[#E85A0D]"
                  >
                    <ShoppingCart className="h-3 w-3" />
                    <span>Add</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      removeItem(product.id)
                      toast.success(`Removed ${product.name} from wishlist`)
                    }}
                    aria-label={`Delete ${product.name} from wishlist`}
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border border-[#E5E7EB] bg-white text-[#6B7280] transition-colors hover:border-[#DC2626] hover:text-[#DC2626]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
