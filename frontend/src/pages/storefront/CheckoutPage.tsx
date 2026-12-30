import { useState, type FormEvent } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Check,
  CreditCard,
  Home,
  Landmark,
  Lock,
  Pencil,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { paymentAssets } from '../../assets'
import { CheckoutStepper } from '../../components/checkout/CheckoutStepper'
import { Container } from '../../components/common/Container'
import { ImageWithFallback } from '../../components/common/ImageWithFallback'
import { env } from '../../config/env'
import { ordersApi } from '../../services/api/orders.api'
import type { NormalizedApiError } from '../../types/api'
import {
  useAddressStore,
  type AddressType,
  type SavedAddress,
} from '../../stores/address.store'
import { useAuthStore } from '../../stores/auth.store'
import { useCartStore } from '../../stores/cart.store'
import { useOrderStore } from '../../stores/order.store'
import { formatNaira } from '../../utils/currency'

type PaymentMethodId = 'paystack' | 'stripe' | 'card' | 'transfer'

const paymentMethods: {
  id: PaymentMethodId
  title: string
  subtitle: string
  logo?: string
  icon: typeof CreditCard
}[] = [
  {
    id: 'paystack',
    title: 'Paystack',
    subtitle: 'NGN Cards, Bank & USSD',
    logo: paymentAssets.paystack,
    icon: ShieldCheck,
  },
  {
    id: 'stripe',
    title: 'Stripe',
    subtitle: 'International Cards',
    logo: paymentAssets.stripe,
    icon: CreditCard,
  },
  {
    id: 'card',
    title: 'Card Payment',
    subtitle: 'Visa & Mastercard',
    logo: paymentAssets.visa,
    icon: CreditCard,
  },
  {
    id: 'transfer',
    title: 'Bank Transfer',
    subtitle: 'Direct NIP transfer',
    icon: Landmark,
  },
]

export function CheckoutPage() {
  const navigate = useNavigate()
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const items = useCartStore((state) => state.items)
  const getTotals = useCartStore((state) => state.getTotals)
  const clearCart = useCartStore((state) => state.clearCart)
  const createOrder = useOrderStore((state) => state.createOrder)
  const [isPlacingOrder, setIsPlacingOrder] = useState(false)
  const selectedItems = items.filter((i) => i.selected)
  const displayItems = selectedItems.length > 0 ? selectedItems : items
  const totals = getTotals(selectedItems.length > 0)

  const addresses = useAddressStore((state) => state.addresses)
  const addAddress = useAddressStore((state) => state.addAddress)
  const updateAddress = useAddressStore((state) => state.updateAddress)
  const deleteAddress = useAddressStore((state) => state.deleteAddress)
  const defaultAddr = addresses.find((a) => a.isDefault) ?? addresses[0]
  const [selectedAddressId, setSelectedAddressId] = useState<string>(
    defaultAddr?.id ?? ''
  )
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('paystack')
  const [agreedTerms, setAgreedTerms] = useState(true)

  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false)
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null)
  const [formState, setFormState] = useState({
    label: '',
    fullName: '',
    street: '',
    city: 'Lagos',
    state: 'Lagos',
    phone: '',
    type: 'home' as AddressType,
  })

  const openAddAddress = () => {
    setEditingAddressId(null)
    setFormState({
      label: '',
      fullName: '',
      street: '',
      city: 'Lagos',
      state: 'Lagos',
      phone: '',
      type: 'home',
    })
    setIsAddressModalOpen(true)
  }

  const openEditAddress = (addr: SavedAddress) => {
    setEditingAddressId(addr.id)
    setFormState({
      label: addr.label,
      fullName: addr.fullName,
      street: addr.street,
      city: addr.city,
      state: addr.state,
      phone: addr.phone,
      type: addr.type,
    })
    setIsAddressModalOpen(true)
  }

  const handleSaveAddress = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!formState.fullName.trim() || !formState.street.trim() || !formState.phone.trim()) {
      toast.error('Please fill in name, street address, and phone number.')
      return
    }

    if (editingAddressId) {
      updateAddress(editingAddressId, {
        ...formState,
        label: formState.label.trim() || formState.fullName.trim(),
      })
      toast.success('Address updated')
    } else {
      const created = addAddress({
        label: formState.label.trim() || formState.fullName.trim(),
        fullName: formState.fullName.trim(),
        street: formState.street.trim(),
        city: formState.city.trim(),
        state: formState.state.trim(),
        lga: formState.city.trim(),
        phone: formState.phone.trim(),
        type: formState.type,
        isDefault: addresses.length === 0,
      })
      setSelectedAddressId(created.id)
      toast.success('New address added')
    }

    setIsAddressModalOpen(false)
  }

  const handleRemoveAddress = (id: string) => {
    deleteAddress(id)
    if (selectedAddressId === id) {
      const next = addresses.find((a) => a.id !== id)
      setSelectedAddressId(next?.id ?? '')
    }
    toast.success('Address removed')
  }

  const handlePayNow = async () => {
    if (displayItems.length === 0) {
      toast.error('Your cart is empty.')
      return
    }
    if (!selectedAddressId) {
      toast.error('Please select or add a shipping address.')
      return
    }
    if (!agreedTerms) {
      toast.error('Please agree to the Terms & Conditions and Privacy Policy.')
      return
    }
    const chosenMethod =
      paymentMethods.find((m) => m.id === paymentMethod)?.title ?? 'Paystack'
    const chosenAddr = addresses.find((a) => a.id === selectedAddressId) ?? addresses[0]

    if (env.isApiMode) {
      if (!isAuthenticated) {
        toast.info('Please sign in to complete your order.')
        navigate('/login', { state: { from: '/checkout' } })
        return
      }
      const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
      const unsyncedItems = displayItems.filter((item) => !UUID_RE.test(item.product.id))
      if (unsyncedItems.length > 0) {
        toast.error(
          'Your cart has older preview items not synced to Supabase. Clear your cart and re-add from the live storefront.',
          {
            action: {
              label: 'Clear Cart',
              onClick: () => {
                clearCart()
                navigate('/products')
              },
            },
          }
        )
        return
      }
      setIsPlacingOrder(true)
      try {
        const created = await ordersApi.createOrder({
          items: displayItems.map((item) => ({
            productId: item.product.id,
            selectedColor: item.selectedColor,
            quantity: item.quantity,
          })),
          shippingAddress: {
            fullName: chosenAddr?.fullName ?? 'ShopEase Customer',
            phone: chosenAddr?.phone ?? '',
            street: chosenAddr?.street ?? '',
            city: chosenAddr?.city ?? 'Lagos',
            state: chosenAddr?.state ?? 'Lagos',
          },
        })

        const orderRecord = created.order as {
          order_number: string
          tracking_number?: string
          total_kobo?: number
        }
        const orderNumber = orderRecord.order_number
        const callbackUrl = `${window.location.origin}/payment/processing?order=${encodeURIComponent(orderNumber)}`

        const init = await ordersApi.initializePaystack({
          orderNumber,
          callbackUrl,
        })

        if (init.authorizationUrl) {
          window.location.assign(init.authorizationUrl)
          return
        }

        navigate(`/payment/processing?order=${encodeURIComponent(orderNumber)}&reference=${encodeURIComponent(init.reference)}`, {
          state: {
            orderNumber,
            trackingNumber: orderRecord.tracking_number,
            orderTotal: orderRecord.total_kobo ? orderRecord.total_kobo / 100 : totals.total,
            paymentMethod: chosenMethod,
            itemSummary: displayItems[0]?.product.name ?? 'ShopEase Order',
            itemImage: displayItems[0]?.product.image ?? '',
            itemColor: displayItems[0]?.selectedColor ?? 'Default',
            itemCount: totals.selectedCount,
            verified: false,
          },
        })
      } catch (err) {
        const apiErr = err as NormalizedApiError
        toast.error(
          apiErr.message || 'Could not start checkout. Please verify your cart items and try again.'
        )
      } finally {
        setIsPlacingOrder(false)
      }
      return
    }

    const createdOrder = createOrder({
      items: displayItems.map((item) => ({
        productId: item.product.id,
        name: item.product.name,
        subtitle: item.product.subtitle,
        slug: item.product.slug,
        image: item.product.image,
        color: item.selectedColor,
        quantity: item.quantity,
        unitPrice: item.product.price,
      })),
      totalAmount: totals.total,
      paymentMethod: chosenMethod,
      shippingAddress: {
        fullName: chosenAddr?.fullName ?? 'ShopEase Customer',
        street: chosenAddr?.street ?? '',
        cityState: `${chosenAddr?.city ?? 'Lagos'}, ${chosenAddr?.state ?? 'Lagos'}, Nigeria`,
        phone: chosenAddr?.phone ?? '',
      },
    })
    toast.success(`Order #${createdOrder.orderNumber} created (preview)`)
    navigate('/payment/processing', {
      state: {
        orderNumber: createdOrder.orderNumber,
        trackingNumber: createdOrder.trackingNumber,
        orderTotal: totals.total,
        paymentMethod: chosenMethod,
        itemSummary: displayItems[0]?.product.name ?? 'ShopEase Order',
        itemImage: displayItems[0]?.product.image ?? '',
        itemColor: displayItems[0]?.selectedColor ?? 'Default',
        itemCount: totals.selectedCount,
      },
    })
  }

  return (
    <div className="min-h-screen w-full bg-white"><Container className="px-3 py-4 sm:px-6 sm:py-6 lg:px-8">
      <CheckoutStepper activeStep={1} />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_360px]">
        {/* Left: 3 Checkout Step Cards */}
        <div className="space-y-4">
          {/* Card 1: Shipping Address */}
          <section className="rounded-md border border-[#EAECF0] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-start gap-3">
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FF6B1A] text-xs font-extrabold text-white">
                  1
                </span>
                <div>
                  <h1 className="text-base font-extrabold text-[#1F242D]">
                    Shipping Address
                  </h1>
                  <p className="text-xs text-[#6B7280]">
                    Where should we deliver your order?
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={openAddAddress}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#FF6B1A] hover:text-[#E85A0D]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add New Address</span>
              </button>
            </div>

            {addresses.length === 0 ? (
              <div className="rounded-md border border-dashed border-[#D1D5DB] p-6 text-center text-xs text-[#6B7280]">
                No saved addresses yet. Click <strong>+ Add New Address</strong> to continue.
              </div>
            ) : (
              <div className="space-y-2.5">
                {addresses.map((addr) => {
                  const isSelected = addr.id === selectedAddressId
                  return (
                    <div
                      key={addr.id}
                      onClick={() => setSelectedAddressId(addr.id)}
                      role="radio"
                      aria-checked={isSelected}
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          setSelectedAddressId(addr.id)
                        }
                      }}
                      className={`flex cursor-pointer flex-wrap items-center justify-between gap-3 rounded-md border p-3.5 transition-all sm:flex-nowrap ${
                        isSelected
                          ? 'border-[#FF6B1A] bg-[#FFF8F3]'
                          : 'border-[#E5E7EB] bg-white hover:border-[#FFC5A0]'
                      }`}
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <span
                          className={`mt-1 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                            isSelected
                              ? 'border-[#FF6B1A] bg-[#FF6B1A]'
                              : 'border-[#9CA3AF] bg-white'
                          }`}
                        >
                          {isSelected && (
                            <span className="h-1.5 w-1.5 rounded-full bg-white" />
                          )}
                        </span>

                        {addr.type === 'office' ? (
                          <Briefcase className="mt-0.5 h-4 w-4 shrink-0 text-[#1F242D]" />
                        ) : (
                          <Home className="mt-0.5 h-4 w-4 shrink-0 text-[#1F242D]" />
                        )}

                        <div className="min-w-0 text-xs">
                          <p className="font-bold text-[#1F242D]">{addr.label}</p>
                          <p className="mt-0.5 text-[#4B5563]">
                            {addr.street}, {addr.city}, Nigeria
                          </p>
                          <p className="mt-0.5 text-[#6B7280]">{addr.phone}</p>
                        </div>
                      </div>

                      <div
                        className="flex shrink-0 items-center gap-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => openEditAddress(addr)}
                          className="inline-flex h-8 items-center gap-1 rounded-sm border border-[#E5E7EB] bg-white px-2.5 text-xs font-semibold text-[#374151] hover:border-[#FF6B1A] hover:text-[#FF6B1A]"
                        >
                          <Pencil className="h-3 w-3" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveAddress(addr.id)}
                          className="inline-flex h-8 items-center gap-1 rounded-sm border border-[#E5E7EB] bg-white px-2.5 text-xs font-semibold text-[#374151] hover:border-[#E53935] hover:text-[#E53935]"
                        >
                          <Trash2 className="h-3 w-3" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </section>

          {/* Card 2: Payment Method */}
          <section className="rounded-md border border-[#EAECF0] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <div className="mb-4 flex items-start gap-3">
              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FF6B1A] text-xs font-extrabold text-white">
                2
              </span>
              <div>
                <h2 className="text-base font-extrabold text-[#1F242D]">
                  Payment Method
                </h2>
                <p className="text-xs text-[#6B7280]">
                  Choose your preferred payment method
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {paymentMethods.map((method) => {
                const Icon = method.icon
                const isActive = paymentMethod === method.id
                return (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => setPaymentMethod(method.id)}
                    aria-pressed={isActive}
                    className={`relative flex flex-col items-center rounded-md border p-3 text-center transition-all ${
                      isActive
                        ? 'border-[#FF6B1A] bg-[#FFF8F3] ring-1 ring-[#FF6B1A]'
                        : 'border-[#E5E7EB] bg-white hover:border-[#FFC5A0]'
                    }`}
                  >
                    <span
                      className={`absolute top-2 left-2 inline-flex h-4 w-4 items-center justify-center rounded-full border ${
                        isActive
                          ? 'border-[#FF6B1A] bg-[#FF6B1A] text-white'
                          : 'border-[#D1D5DB] bg-white'
                      }`}
                    >
                      {isActive && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
                    </span>
                    <div className="mt-2 flex h-7 w-14 items-center justify-center rounded bg-white px-1">
                      {method.logo ? (
                        <img
                          src={method.logo}
                          alt={method.title}
                          className="h-5 w-auto max-w-full object-contain"
                        />
                      ) : (
                        <Icon className="h-5 w-5 text-[#152C5B]" />
                      )}
                    </div>
                    <span className="mt-1.5 text-xs font-semibold text-[#1F242D]">
                      {method.title}
                    </span>
                    <span className="mt-0.5 text-[10px] leading-tight text-[#6B7280]">
                      {method.subtitle}
                    </span>
                  </button>
                )
              })}
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-sm border border-[#E5E7EB] bg-[#F8FAFC] px-3 py-2 text-[11px] text-[#4B5563]">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#047857]" />
                Encrypted checkout verified server-side
              </span>
              <span className="flex items-center gap-1.5">
                {[paymentAssets.visa, paymentAssets.mastercard, paymentAssets.paystack, paymentAssets.stripe].map(
                  (src, idx) => (
                    <img
                      key={idx}
                      src={src}
                      alt=""
                      aria-hidden="true"
                      className="h-5 w-9 rounded bg-white px-1 py-0.5 object-contain ring-1 ring-[#E5E7EB]"
                    />
                  )
                )}
              </span>
            </div>
          </section>

          {/* Card 3: Review & Place Order */}
          <section className="rounded-md border border-[#EAECF0] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <div className="mb-3 flex items-start gap-3">
              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FF6B1A] text-xs font-extrabold text-white">
                3
              </span>
              <div>
                <h2 className="text-base font-extrabold text-[#1F242D]">
                  Review &amp; Place Order
                </h2>
                <p className="text-xs text-[#6B7280]">
                  Please review your order before proceeding
                </p>
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 text-xs text-[#374151]">
              <input
                type="checkbox"
                checked={agreedTerms}
                onChange={(e) => setAgreedTerms(e.target.checked)}
                className="h-4 w-4 rounded border-[#D1D5DB] accent-[#FF6B1A]"
              />
              <span>
                I agree to the{' '}
                <Link to="/terms" className="font-semibold text-[#1D4ED8] hover:underline">
                  Terms &amp; Conditions
                </Link>{' '}
                and{' '}
                <Link to="/privacy" className="font-semibold text-[#1D4ED8] hover:underline">
                  Privacy Policy
                </Link>
              </span>
            </label>
          </section>

          <Link
            to="/cart"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] hover:text-[#FF6B1A]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Cart</span>
          </Link>
        </div>

        {/* Right: Sticky Order Summary */}
        <aside className="h-fit rounded-md border border-[#EAECF0] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] lg:sticky lg:top-[88px]">
          <div className="mb-4 flex items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-sm bg-[#FF6B1A] text-white">
              <ShoppingBag className="h-4 w-4" />
            </span>
            <h2 className="text-base font-extrabold text-[#1F242D]">Order Summary</h2>
          </div>

          {displayItems.length === 0 ? (
            <div className="rounded-md bg-[#F9FAFB] p-4 text-center text-xs text-[#6B7280]">
              Your cart is empty.{' '}
              <Link to="/products" className="font-semibold text-[#FF6B1A] hover:underline">
                Browse products
              </Link>
            </div>
          ) : (
            <div className="max-h-64 space-y-3 overflow-y-auto pr-1">
              {displayItems.map(({ product, quantity, selectedColor }) => (
                <div
                  key={product.id}
                  className="flex items-start gap-3 border-b border-[#F3F4F6] pb-3 last:border-b-0 last:pb-0"
                >
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-sm bg-[#F7F8FA]">
                    <ImageWithFallback
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-contain p-1"
                    />
                  </div>
                  <div className="min-w-0 flex-1 text-xs">
                    <p className="line-clamp-1 font-bold text-[#1F242D]">
                      {product.name}
                    </p>
                    <p className="text-[11px] text-[#6B7280]">
                      Colour: {selectedColor}
                    </p>
                    <div className="mt-1 flex items-baseline gap-1.5">
                      <span className="font-extrabold text-[#FF6B1A]">
                        {formatNaira(product.price)}
                      </span>
                      {product.originalPrice > product.price && (
                        <span className="text-[10px] text-[#9CA3AF] line-through">
                          {formatNaira(product.originalPrice)}
                        </span>
                      )}
                    </div>
                  </div>
                  <span className="shrink-0 text-xs font-bold text-[#4B5563]">
                    ×{quantity}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Totals */}
          <div className="mt-4 space-y-2 border-t border-[#EAECF0] pt-4 text-xs sm:text-sm">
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
            {totals.promoDiscount > 0 && (
              <div className="flex justify-between text-[#4B5563]">
                <span>Promo Discount</span>
                <span className="font-semibold text-[#15803D]">
                  -{formatNaira(totals.promoDiscount)}
                </span>
              </div>
            )}
            <div className="flex justify-between text-[#4B5563]">
              <span>Shipping Fee</span>
              <span className="font-semibold text-[#15803D]">
                {totals.shippingFee === 0 ? '₦0 Free' : formatNaira(totals.shippingFee)}
              </span>
            </div>
          </div>

          {totals.shippingFee === 0 && totals.selectedCount > 0 && (
            <div className="mt-3 flex items-center gap-2 rounded-md bg-[#FFF4EC] px-3 py-2.5 text-xs">
              <Truck className="h-4 w-4 shrink-0 text-[#1F242D]" />
              <div>
                <p className="font-bold text-[#1F242D]">Free Shipping</p>
                <p className="text-[11px] text-[#6B7280]">
                  Your order qualifies for free shipping!
                </p>
              </div>
            </div>
          )}

          <div className="mt-4 flex items-baseline justify-between border-t border-[#EAECF0] pt-4">
            <span className="text-base font-bold text-[#1F242D]">Total</span>
            <span className="text-2xl font-extrabold text-[#FF6B1A]">
              {formatNaira(totals.total)}
            </span>
          </div>

          <button
            type="button"
            disabled={isPlacingOrder}
            onClick={handlePayNow}
            className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#FF6B1A] text-sm font-bold text-white shadow-xs transition-colors hover:bg-[#E85A0D] disabled:opacity-60"
          >
            <Lock className="h-4 w-4" />
            <span>{isPlacingOrder ? 'Redirecting to Paystack...' : 'Pay Now'}</span>
            {!isPlacingOrder ? <ArrowRight className="h-4 w-4" /> : null}
          </button>

          <p className="mt-2.5 text-center text-[10.5px] text-[#6B7280]">
            {env.isApiMode
              ? 'Totals are calculated & verified securely by the server before Paystack checkout.'
              : 'UI preview only — authoritative totals & Paystack verification happen on the backend.'}
          </p>
        </aside>
      </div>

      {/* Add / Edit Address Modal */}
      {isAddressModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={editingAddressId ? 'Edit address' : 'Add new address'}
        >
          <div className="w-full max-w-md rounded-md bg-white p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-extrabold text-[#1F242D]">
                {editingAddressId ? 'Edit Address' : 'Add New Address'}
              </h2>
              <button
                type="button"
                onClick={() => setIsAddressModalOpen(false)}
                aria-label="Close modal"
                className="inline-flex h-8 w-8 items-center justify-center rounded-sm text-[#4B5563] hover:bg-[#F5F6F8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveAddress} className="space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-semibold text-[#374151]">
                  Address Label (e.g. Home, Office)
                </label>
                <input
                  type="text"
                  value={formState.label}
                  onChange={(e) => setFormState({ ...formState, label: e.target.value })}
                  placeholder="Home Address"
                  className="h-9 w-full rounded-sm border border-[#D1D5DB] px-3 focus:border-[#FF6B1A] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-[#374151]">
                  Recipient Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={formState.fullName}
                  onChange={(e) => setFormState({ ...formState, fullName: e.target.value })}
                  placeholder="Bright Okafor"
                  className="h-9 w-full rounded-sm border border-[#D1D5DB] px-3 focus:border-[#FF6B1A] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-[#374151]">
                  Street Address *
                </label>
                <input
                  type="text"
                  required
                  value={formState.street}
                  onChange={(e) => setFormState({ ...formState, street: e.target.value })}
                  placeholder="12 Adekunle Fajuyi Street"
                  className="h-9 w-full rounded-sm border border-[#D1D5DB] px-3 focus:border-[#FF6B1A] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-semibold text-[#374151]">City</label>
                  <input
                    type="text"
                    value={formState.city}
                    onChange={(e) => setFormState({ ...formState, city: e.target.value })}
                    className="h-9 w-full rounded-sm border border-[#D1D5DB] px-3 focus:border-[#FF6B1A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-[#374151]">State</label>
                  <input
                    type="text"
                    value={formState.state}
                    onChange={(e) => setFormState({ ...formState, state: e.target.value })}
                    className="h-9 w-full rounded-sm border border-[#D1D5DB] px-3 focus:border-[#FF6B1A] focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block font-semibold text-[#374151]">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  value={formState.phone}
                  onChange={(e) => setFormState({ ...formState, phone: e.target.value })}
                  placeholder="+234 806 123 4567"
                  className="h-9 w-full rounded-sm border border-[#D1D5DB] px-3 focus:border-[#FF6B1A] focus:outline-none"
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddressModalOpen(false)}
                  className="h-10 flex-1 rounded-sm border border-[#D1D5DB] font-semibold text-[#374151] hover:bg-[#F5F6F8]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-10 flex-1 rounded-sm bg-[#FF6B1A] font-bold text-white hover:bg-[#E85A0D]"
                >
                  Save Address
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Container>
    </div>
  )
}
