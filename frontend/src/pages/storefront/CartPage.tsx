import { useMemo, useState, type FormEvent } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Lock,
  Minus,
  Plus,
  ShoppingCart,
  Tag,
  ThumbsUp,
  Trash2,
  Truck,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Badge } from '../../components/common/Badge'
import { Container } from '../../components/common/Container'
import { ImageWithFallback } from '../../components/common/ImageWithFallback'
import { CompactProductCard } from '../../components/products/CompactProductCard'
import { productService } from '../../services/product.service'
import {
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
  useCartStore,
} from '../../stores/cart.store'
import { formatNaira } from '../../utils/currency'

export function CartPage() {
  const navigate = useNavigate()
  const [promoInput, setPromoInput] = useState('')

  const items = useCartStore((state) => state.items)
  const promoCode = useCartStore((state) => state.promoCode)
  const updateQuantity = useCartStore((state) => state.updateQuantity)
  const removeItem = useCartStore((state) => state.removeItem)
  const toggleSelectItem = useCartStore((state) => state.toggleSelectItem)
  const toggleSelectAll = useCartStore((state) => state.toggleSelectAll)
  const removeSelected = useCartStore((state) => state.removeSelected)
  const applyPromoCode = useCartStore((state) => state.applyPromoCode)
  const clearPromoCode = useCartStore((state) => state.clearPromoCode)
  const getTotals = useCartStore((state) => state.getTotals)

  const totals = getTotals(true)
  const allSelected = items.length > 0 && items.every((i) => i.selected)
  const selectedItemCount = items.filter((i) => i.selected).length

  const recommended = useMemo(
    () => productService.getPopularProducts(6).slice(0, 5),
    []
  )

  const handleApplyPromo = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const result = applyPromoCode(promoInput)
    if (result.ok) {
      toast.success(result.message)
      setPromoInput('')
    } else {
      toast.error(result.message)
    }
  }

  const handleCheckout = () => {
    if (selectedItemCount === 0) {
      toast.error('Please select at least one item to checkout.')
      return
    }
    navigate('/checkout')
  }

  if (items.length === 0) {
    return (
      <Container className="py-12">
        <div className="mx-auto max-w-md rounded-md border border-[#EAECF0] bg-white p-10 text-center shadow-xs">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FFF4EC] text-[#FF6B1A]">
            <ShoppingCart className="h-8 w-8" />
          </span>
          <h1 className="mt-4 text-xl font-extrabold text-[#1F242D]">
            Your cart is empty
          </h1>
          <p className="mt-1 text-sm text-[#6B7280]">
            Explore Flash Deals and Popular Products to add items to your cart.
          </p>
          <Link
            to="/products"
            className="mt-6 inline-flex h-10 items-center justify-center rounded-sm bg-[#FF6B1A] px-6 text-sm font-bold text-white hover:bg-[#E85A0D]"
          >
            Start Shopping
          </Link>
        </div>

        <section aria-label="You May Also Like" className="mt-10">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-extrabold text-[#1F242D]">
            <ThumbsUp className="h-5 w-5 text-[#FF6B1A]" />
            <span>You May Also Like</span>
          </h2>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
            {recommended.map((prod) => (
              <CompactProductCard key={prod.id} product={prod} />
            ))}
          </div>
        </section>
      </Container>
    )
  }

  return (
    <div className="min-h-screen w-full bg-white"><Container className="px-3 py-4 sm:px-6 sm:py-6 lg:px-8">
      {/* Header Row */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <ShoppingCart className="h-7 w-7 text-[#1F242D]" aria-hidden="true" />
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#1F242D]">
              Shopping Cart
            </h1>
            <p className="text-xs text-[#6B7280]">
              Review your items and proceed to checkout
            </p>
          </div>
        </div>
        <Link
          to="/products"
          className="inline-flex h-9 items-center gap-1.5 rounded-sm border border-[#D1D5DB] bg-white px-4 text-xs font-semibold text-[#1F242D] hover:border-[#FF6B1A] hover:text-[#FF6B1A]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Continue Shopping</span>
        </Link>
      </div>

      {/* Main 2-Column Area */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_340px]">
        {/* Left: Cart Items */}
        <div className="space-y-3">
          {/* Select All Bar */}
          <div className="flex items-center justify-between rounded-md border border-[#EAECF0] bg-white px-4 py-2.5">
            <label className="flex cursor-pointer items-center gap-2.5 text-xs font-semibold text-[#1F242D]">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={(e) => toggleSelectAll(e.target.checked)}
                className="h-4 w-4 rounded border-[#D1D5DB] accent-[#FF6B1A]"
              />
              <span>
                Select All ({items.length} {items.length === 1 ? 'item' : 'items'})
              </span>
            </label>

            <button
              type="button"
              onClick={removeSelected}
              disabled={selectedItemCount === 0}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4B5563] hover:text-[#E53935] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Remove Selected</span>
            </button>
          </div>

          {/* Item Rows */}
          {items.map(({ product, quantity, selectedColor, selected }) => (
            <div
              key={product.id}
              className="flex flex-wrap items-center gap-3 rounded-md border border-[#EAECF0] bg-white p-3 sm:flex-nowrap sm:gap-4"
            >
              <input
                type="checkbox"
                checked={selected}
                onChange={() => toggleSelectItem(product.id)}
                aria-label={`Select ${product.name}`}
                className="h-4 w-4 shrink-0 rounded border-[#D1D5DB] accent-[#FF6B1A]"
              />

              <Link
                to={`/products/${product.slug}`}
                className="relative h-20 w-20 shrink-0 overflow-hidden rounded-sm bg-[#F7F8FA] sm:h-24 sm:w-24"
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
                  className="h-full w-full object-contain p-1.5"
                />
              </Link>

              <div className="min-w-0 flex-1">
                <Link
                  to={`/products/${product.slug}`}
                  className="block truncate text-sm font-bold text-[#1F242D] hover:text-[#FF6B1A]"
                >
                  {product.name}{' '}
                  <span className="font-normal text-[#6B7280]">{product.subtitle}</span>
                </Link>
                <p className="mt-0.5 text-xs text-[#6B7280]">
                  {selectedColor !== 'Default' && (
                    <span>Colour: {selectedColor} | </span>
                  )}
                  <span>
                    Source: {product.source === 'NIGERIA' ? 'NG Stock' : 'China'}
                  </span>
                </p>
                <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-[#15803D]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#15803D]" />
                  In Stock
                </p>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="text-sm font-extrabold text-[#FF6B1A]">
                    {formatNaira(product.price)}
                  </span>
                  {product.originalPrice > product.price && (
                    <span className="text-xs text-[#9CA3AF] line-through">
                      {formatNaira(product.originalPrice)}
                    </span>
                  )}
                </div>
              </div>

              {/* Quantity Stepper */}
              <div className="inline-flex items-center rounded-sm border border-[#E5E7EB]">
                <button
                  type="button"
                  onClick={() => updateQuantity(product.id, quantity - 1)}
                  aria-label="Decrease quantity"
                  className="inline-flex h-8 w-8 items-center justify-center text-[#374151] hover:bg-[#F5F6F8]"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-8 text-center text-sm font-semibold">{quantity}</span>
                <button
                  type="button"
                  onClick={() => updateQuantity(product.id, quantity + 1)}
                  aria-label="Increase quantity"
                  className="inline-flex h-8 w-8 items-center justify-center text-[#374151] hover:bg-[#F5F6F8]"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Line Total + Delete */}
              <div className="flex items-center gap-3 sm:w-28 sm:justify-end">
                <span className="text-base font-extrabold text-[#FF6B1A]">
                  {formatNaira(product.price * quantity)}
                </span>
                <button
                  type="button"
                  onClick={() => removeItem(product.id)}
                  aria-label={`Remove ${product.name}`}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-sm text-[#6B7280] hover:bg-[#FEF2F2] hover:text-[#E53935]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Right: Sticky Order Summary */}
        <aside className="h-fit rounded-md border border-[#EAECF0] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] lg:sticky lg:top-[88px]">
          <h2 className="text-lg font-extrabold text-[#1F242D]">Order Summary</h2>

          <div className="mt-4 space-y-2.5 text-sm">
            <div className="flex justify-between text-[#4B5563]">
              <span>Subtotal ({totals.selectedCount} items)</span>
              <span className="font-semibold text-[#1F242D]">
                {formatNaira(totals.listSubtotal)}
              </span>
            </div>
            {totals.productDiscount > 0 && (
              <div className="flex justify-between text-[#4B5563]">
                <span className="inline-flex items-center gap-1">
                  Discount
                  <Tag className="h-3.5 w-3.5 text-[#15803D]" />
                </span>
                <span className="font-semibold text-[#15803D]">
                  -{formatNaira(totals.productDiscount)}
                </span>
              </div>
            )}
            {totals.promoDiscount > 0 && (
              <div className="flex justify-between text-[#4B5563]">
                <span className="inline-flex items-center gap-1.5">
                  Promo ({promoCode})
                  <button
                    type="button"
                    onClick={clearPromoCode}
                    className="text-[11px] font-semibold text-[#E53935] hover:underline"
                  >
                    Remove
                  </button>
                </span>
                <span className="font-semibold text-[#15803D]">
                  -{formatNaira(totals.promoDiscount)}
                </span>
              </div>
            )}
            <div className="flex justify-between text-[#4B5563]">
              <span>Shipping Fee</span>
              <span className="inline-flex items-center gap-1 font-semibold text-[#15803D]">
                {totals.shippingFee === 0 ? (
                  <>
                    <span className="text-[#1F242D]">₦0</span>
                    <span className="rounded bg-[#ECFDF5] px-1.5 py-0.5 text-[10px] font-bold text-[#15803D]">
                      Free
                    </span>
                  </>
                ) : (
                  <span className="text-[#1F242D]">{formatNaira(totals.shippingFee)}</span>
                )}
              </span>
            </div>
          </div>

          {/* Promo Code Input */}
          <form onSubmit={handleApplyPromo} className="mt-4 flex gap-2">
            <label htmlFor="cart-promo-input" className="sr-only">
              Promo code
            </label>
            <input
              id="cart-promo-input"
              type="text"
              value={promoInput}
              onChange={(e) => setPromoInput(e.target.value)}
              placeholder="Enter promo code (e.g. EASE10)"
              className="h-9 min-w-0 flex-1 rounded-sm border border-[#D1D5DB] bg-[#F9FAFB] px-3 text-xs text-[#1F242D] placeholder:text-[#9CA3AF] focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              className="h-9 shrink-0 rounded-sm bg-[#FF6B1A] px-4 text-xs font-bold text-white hover:bg-[#E85A0D]"
            >
              Apply
            </button>
          </form>

          {/* Free Shipping Banner */}
          {totals.amountToFreeShipping > 0 && totals.saleSubtotal > 0 ? (
            <div className="mt-4 flex items-center gap-2.5 rounded-md border border-[#FFD6B0] bg-[#FFF4EC] p-3 text-xs">
              <Truck className="h-5 w-5 shrink-0 text-[#FF6B1A]" />
              <div>
                <p className="font-bold text-[#1F242D]">
                  Add {formatNaira(totals.amountToFreeShipping)} for Free Shipping
                </p>
                <p className="text-[11px] text-[#6B7280]">
                  Save {formatNaira(STANDARD_SHIPPING_FEE)} on delivery over{' '}
                  {formatNaira(FREE_SHIPPING_THRESHOLD)}.
                </p>
              </div>
            </div>
          ) : (
            <div className="mt-4 flex items-center gap-2.5 rounded-md border border-[#F5E0B5] bg-[#FFFBF0] p-3 text-xs">
              <Truck className="h-5 w-5 shrink-0 text-[#1F242D]" />
              <div className="flex-1">
                <p className="font-bold text-[#1F242D]">Free Shipping</p>
                <p className="text-[11px] text-[#15803D]">
                  You save {formatNaira(STANDARD_SHIPPING_FEE)} on delivery!
                </p>
              </div>
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#15803D]" />
            </div>
          )}

          {/* Total */}
          <div className="mt-4 flex items-baseline justify-between border-t border-[#EAECF0] pt-4">
            <span className="text-base font-bold text-[#1F242D]">Total</span>
            <span className="text-2xl font-extrabold text-[#FF6B1A]">
              {formatNaira(totals.total)}
            </span>
          </div>

          <p className="mt-1 text-[10.5px] text-[#9CA3AF]">
            Estimated preview total. Final charges are confirmed by the backend at checkout.
          </p>

          {/* Checkout Buttons */}
          <div className="mt-4 space-y-2">
            <button
              type="button"
              onClick={handleCheckout}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#FF6B1A] text-sm font-bold text-white shadow-xs transition-colors hover:bg-[#E85A0D]"
            >
              <Lock className="h-4 w-4" />
              <span>Proceed to Checkout</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <p className="text-center text-xs text-[#9CA3AF]">or</p>
            <button
              type="button"
              onClick={handleCheckout}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md border border-[#D1D5DB] bg-white text-xs font-bold text-[#011B33] transition-colors hover:bg-[#F9FAFB]"
            >
              <span className="inline-block h-3 w-3 rounded-xs bg-[#00C3F7]" />
              <span>Pay with Paystack</span>
            </button>
          </div>
        </aside>
      </div>

      {/* You May Also Like */}
      <section aria-label="You May Also Like" className="mt-9">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-extrabold text-[#1F242D] sm:text-xl">
          <ThumbsUp className="h-5 w-5 text-[#FF6B1A]" />
          <span>You May Also Like</span>
        </h2>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
          {recommended.map((prod) => (
            <CompactProductCard key={prod.id} product={prod} />
          ))}
        </div>
      </section>
    </Container>
    </div>
  )
}
