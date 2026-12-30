import { useEffect } from 'react'
import {
  ArrowRight,
  CheckCircle2,
  Heart,
  Lock,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  X,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useCartStore } from '../../stores/cart.store'
import { useWishlistStore } from '../../stores/wishlist.store'
import { formatNaira } from '../../utils/currency'
import { Badge } from '../common/Badge'
import { ImageWithFallback } from '../common/ImageWithFallback'

export function CartDrawer() {
  const navigate = useNavigate()
  const isOpen = useCartStore((state) => state.isDrawerOpen)
  const items = useCartStore((state) => state.items)
  const closeDrawer = useCartStore((state) => state.closeDrawer)
  const updateQuantity = useCartStore((state) => state.updateQuantity)
  const removeItem = useCartStore((state) => state.removeItem)
  const getTotals = useCartStore((state) => state.getTotals)

  const wishlistIds = useWishlistStore((state) => state.productIds)
  const toggleWishlist = useWishlistStore((state) => state.toggleItem)

  const totalCount = items.reduce((sum, i) => sum + i.quantity, 0)
  const totals = getTotals(false)

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) closeDrawer()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen, closeDrawer])

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  if (!isOpen) return null

  const handleCheckout = () => {
    closeDrawer()
    navigate('/checkout')
  }

  const handlePaystackInfo = () => {
    closeDrawer()
    navigate('/checkout')
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart drawer"
    >
      {/* Backdrop */}
      <button
        type="button"
        onClick={closeDrawer}
        aria-label="Close cart drawer"
        className="absolute inset-0 bg-black/45 backdrop-blur-[1px]"
      />

      {/* Drawer Panel */}
      <aside className="relative flex h-full w-full max-w-[400px] flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E5E7EB] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#FF6B1A] text-white">
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            </span>
            <h2 className="text-base font-extrabold text-[#1F242D]">
              Your Cart ({totalCount} {totalCount === 1 ? 'Item' : 'Items'})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close cart"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#4B5563] hover:bg-[#F5F6F8] hover:text-[#1F242D]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#FFF4EC] text-[#FF6B1A]">
              <ShoppingBag className="h-8 w-8" />
            </span>
            <p className="mt-4 text-base font-bold text-[#1F242D]">Your cart is empty</p>
            <p className="mt-1 text-xs text-[#6B7280]">
              Add products from Flash Deals or the catalog to see them here.
            </p>
            <Link
              to="/products"
              onClick={closeDrawer}
              className="mt-5 inline-flex h-10 items-center justify-center rounded-lg bg-[#FF6B1A] px-6 text-sm font-semibold text-white hover:bg-[#E85A0D]"
            >
              Browse Products
            </Link>
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
              {items.map(({ product, quantity, selectedColor }) => {
                const isSaved = wishlistIds.includes(product.id)
                return (
                  <div
                    key={product.id}
                    className="flex gap-3 rounded-xl border border-[#EAECF0] bg-white p-2.5"
                  >
                    <Link
                      to={`/products/${product.slug}`}
                      onClick={closeDrawer}
                      className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-[#F7F8FA]"
                    >
                      {product.discount > 0 && (
                        <Badge
                          variant="discount"
                          className="absolute top-1 left-1 z-10 rounded px-1 py-0.5 text-[9px]"
                        >
                          -{product.discount}%
                        </Badge>
                      )}
                      <ImageWithFallback
                        src={product.image}
                        alt={product.name}
                        className="h-full w-full object-contain p-1"
                      />
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          to={`/products/${product.slug}`}
                          onClick={closeDrawer}
                          className="line-clamp-1 text-[13px] font-bold text-[#1F242D] hover:text-[#FF6B1A]"
                        >
                          {product.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => toggleWishlist(product.id)}
                          aria-label={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}
                          className="shrink-0 text-[#6B7280] hover:text-[#E53935]"
                        >
                          <Heart
                            className={`h-4 w-4 ${
                              isSaved ? 'fill-[#E53935] text-[#E53935]' : ''
                            }`}
                          />
                        </button>
                      </div>

                      <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-[#6B7280]">
                        {selectedColor !== 'Default' && (
                          <span>Colour: {selectedColor} ·</span>
                        )}
                        <span className="inline-flex items-center gap-1 font-medium text-[#15803D]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#15803D]" />
                          In Stock
                        </span>
                      </p>

                      <div className="mt-1 flex items-baseline gap-1.5">
                        <span className="text-[13.5px] font-extrabold text-[#FF6B1A]">
                          {formatNaira(product.price)}
                        </span>
                        {product.originalPrice > product.price && (
                          <span className="text-[10.5px] text-[#9CA3AF] line-through">
                            {formatNaira(product.originalPrice)}
                          </span>
                        )}
                      </div>

                      <div className="mt-2 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-md border border-[#E5E7EB]">
                          <button
                            type="button"
                            onClick={() => updateQuantity(product.id, quantity - 1)}
                            aria-label="Decrease quantity"
                            className="inline-flex h-7 w-7 items-center justify-center text-[#374151] hover:bg-[#F5F6F8]"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-7 text-center text-xs font-semibold">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(product.id, quantity + 1)}
                            aria-label="Increase quantity"
                            className="inline-flex h-7 w-7 items-center justify-center text-[#374151] hover:bg-[#F5F6F8]"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeItem(product.id)}
                          aria-label={`Remove ${product.name}`}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#6B7280] hover:bg-[#FEF2F2] hover:text-[#E53935]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}

              {/* Free Shipping Threshold Banner */}
              {totals.amountToFreeShipping > 0 ? (
                <Link
                  to="/products"
                  onClick={closeDrawer}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[#FFD6B0] bg-[#FFF4EC] px-3.5 py-2.5 text-xs font-semibold text-[#C24405] transition-colors hover:bg-[#FFE9D6]"
                >
                  <span className="flex items-center gap-2">
                    <Tag className="h-4 w-4 shrink-0 text-[#FF6B1A]" />
                    <span>
                      Add {formatNaira(totals.amountToFreeShipping)} more for FREE Shipping!
                    </span>
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                </Link>
              ) : (
                <div className="flex items-center gap-2 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 py-2.5 text-xs font-semibold text-[#15803D]">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>You unlocked FREE shipping on this order!</span>
                </div>
              )}
            </div>

            {/* Footer Order Summary */}
            <div className="border-t border-[#E5E7EB] bg-[#FCFCFD] px-5 py-4">
              <h3 className="mb-2.5 text-sm font-bold text-[#1F242D]">Order Summary</h3>
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-[#4B5563]">
                  <span>Subtotal ({totals.selectedCount} items)</span>
                  <span className="font-semibold text-[#1F242D]">
                    {formatNaira(totals.listSubtotal)}
                  </span>
                </div>
                {totals.productDiscount > 0 && (
                  <div className="flex justify-between text-[#4B5563]">
                    <span>Discount</span>
                    <span className="font-semibold text-[#15803D]">
                      -{formatNaira(totals.productDiscount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-[#4B5563]">
                  <span>Shipping Fee</span>
                  <span className="font-semibold text-[#15803D]">
                    {totals.shippingFee === 0 ? 'Free' : formatNaira(totals.shippingFee)}
                  </span>
                </div>
                <div className="flex items-baseline justify-between border-t border-[#E5E7EB] pt-2.5 text-sm font-bold">
                  <span className="text-[#1F242D]">Total</span>
                  <span className="text-lg font-extrabold text-[#FF6B1A]">
                    {formatNaira(totals.total)}
                  </span>
                </div>
              </div>

              <div className="mt-3.5 space-y-2">
                <button
                  type="button"
                  onClick={handleCheckout}
                  className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-[#FF6B1A] text-sm font-bold text-white shadow-xs transition-colors hover:bg-[#E85A0D]"
                >
                  <Lock className="h-3.5 w-3.5" />
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <p className="text-center text-[11px] text-[#9CA3AF]">or</p>
                <button
                  type="button"
                  onClick={handlePaystackInfo}
                  className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-[#D1D5DB] bg-white text-xs font-bold text-[#011B33] transition-colors hover:bg-[#F9FAFB]"
                >
                  <span className="inline-block h-2.5 w-2.5 rounded-xs bg-[#00C3F7]" />
                  <span>Pay with Paystack</span>
                </button>
                <Link
                  to="/cart"
                  onClick={closeDrawer}
                  className="block pt-1 text-center text-xs font-semibold text-[#4B5563] hover:text-[#FF6B1A]"
                >
                  View Full Cart
                </Link>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  )
}
