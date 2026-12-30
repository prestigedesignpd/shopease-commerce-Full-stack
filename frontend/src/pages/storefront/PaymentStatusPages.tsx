import { useEffect, useState, type CSSProperties } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Copy,
  Home,
  Loader2,
  Package,
  RotateCw,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { paymentAssets } from '../../assets'
import { CheckoutStepper } from '../../components/checkout/CheckoutStepper'
import { HelpSupportBar } from '../../components/checkout/HelpSupportBar'
import { TrustAssuranceStrip } from '../../components/checkout/TrustAssuranceStrip'
import { BrandLogo } from '../../components/common/BrandLogo'
import { Container } from '../../components/common/Container'
import { ImageWithFallback } from '../../components/common/ImageWithFallback'
import { env } from '../../config/env'
import { ordersApi } from '../../services/api/orders.api'
import { useCartStore } from '../../stores/cart.store'
import type { NormalizedApiError } from '../../types/api'
import { formatNaira } from '../../utils/currency'

interface PaymentNavState {
  orderTotal?: number
  paymentMethod?: string
  itemSummary?: string
  itemImage?: string
  itemColor?: string
  itemCount?: number
  orderNumber?: string
  reference?: string
  verified?: boolean
  errorMessage?: string
}

const paymentSteps = [
  { number: 1, label: 'Checkout' },
  { number: 2, label: 'Payment Processing', isCardIcon: true },
  { number: 3, label: 'Payment Complete' },
] as const

const CONFETTI_PIECES = [
  { left: '8%', color: '#FF6B1A', x: '-24px', rot: '420deg', delay: '0s', dur: '2.6s', w: 8, h: 12 },
  { left: '16%', color: '#22C55E', x: '18px', rot: '-380deg', delay: '0.2s', dur: '3.1s', w: 10, h: 6 },
  { left: '25%', color: '#FACC15', x: '-14px', rot: '510deg', delay: '0.45s', dur: '2.8s', w: 7, h: 11 },
  { left: '34%', color: '#3B82F6', x: '22px', rot: '600deg', delay: '0.1s', dur: '3.3s', w: 9, h: 9 },
  { left: '44%', color: '#EC4899', x: '-18px', rot: '-460deg', delay: '0.35s', dur: '2.9s', w: 8, h: 12 },
  { left: '53%', color: '#FF6B1A', x: '26px', rot: '490deg', delay: '0.15s', dur: '2.7s', w: 11, h: 6 },
  { left: '62%', color: '#10B981', x: '-20px', rot: '-520deg', delay: '0.5s', dur: '3.2s', w: 7, h: 11 },
  { left: '71%', color: '#8B5CF6', x: '14px', rot: '440deg', delay: '0.25s', dur: '2.9s', w: 9, h: 9 },
  { left: '80%', color: '#FACC15', x: '-26px', rot: '-410deg', delay: '0.4s', dur: '3.0s', w: 8, h: 12 },
  { left: '89%', color: '#06B6D4', x: '20px', rot: '560deg', delay: '0.05s', dur: '2.8s', w: 10, h: 6 },
  { left: '12%', color: '#F43F5E', x: '14px', rot: '480deg', delay: '0.8s', dur: '3.1s', w: 7, h: 10 },
  { left: '48%', color: '#22C55E', x: '-10px', rot: '-540deg', delay: '0.9s', dur: '2.7s', w: 9, h: 7 },
  { left: '68%', color: '#FF6B1A', x: '16px', rot: '500deg', delay: '0.7s', dur: '3.2s', w: 8, h: 11 },
  { left: '85%', color: '#3B82F6', x: '-16px', rot: '-430deg', delay: '1.0s', dur: '2.9s', w: 7, h: 10 },
]

function PartyConfetti() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 h-72 overflow-hidden"
    >
      {CONFETTI_PIECES.map((piece, idx) => (
        <span
          key={idx}
          className="se-confetti-piece absolute -top-4 rounded-[2px]"
          style={
            {
              left: piece.left,
              width: `${piece.w}px`,
              height: `${piece.h}px`,
              backgroundColor: piece.color,
              '--confetti-x': piece.x,
              '--confetti-rot': piece.rot,
              '--confetti-delay': piece.delay,
              '--confetti-dur': piece.dur,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}

export function PaymentProcessingPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const clearCart = useCartStore((s) => s.clearCart)
  const state = (location.state as PaymentNavState | null) ?? {}
  const reference = searchParams.get('reference') ?? searchParams.get('trxref') ?? state.reference ?? ''
  const orderNumberFromQuery = searchParams.get('order') ?? state.orderNumber ?? ''
  const orderTotal = state.orderTotal ?? 0
  const itemSummary = state.itemSummary ?? 'ShopEase Order'
  const itemColor = state.itemColor ?? 'Default'
  const itemCount = state.itemCount ?? 1
  const [statusNote, setStatusNote] = useState(
    reference
      ? 'Confirming your Paystack transaction securely with our server...'
      : 'Please do not close this page while we process your payment.'
  )

  useEffect(() => {
    if (!env.isApiMode || !reference) return
    let active = true
    setStatusNote('Confirming your payment with Paystack...')
    ordersApi
      .verifyPaystack(reference)
      .then((result) => {
        if (!active) return
        const payload = result as {
          alreadyProcessed?: boolean
          verified?: { amountKobo?: number; channel?: string | null; reference?: string }
          payment?: { amount_kobo?: number; channel?: string | null }
        }
        const amountKobo = payload.verified?.amountKobo ?? payload.payment?.amount_kobo
        const channel = payload.verified?.channel ?? payload.payment?.channel ?? 'Paystack'
        clearCart()
        navigate('/payment/success', {
          replace: true,
          state: {
            ...state,
            orderNumber: orderNumberFromQuery || reference,
            reference,
            orderTotal: amountKobo ? amountKobo / 100 : orderTotal,
            paymentMethod: channel ? `Paystack (${channel})` : 'Paystack',
            verified: true,
          },
        })
      })
      .catch((err) => {
        if (!active) return
        const apiErr = err as NormalizedApiError
        navigate('/payment/failed', {
          replace: true,
          state: {
            ...state,
            reference,
            orderNumber: orderNumberFromQuery,
            errorMessage: apiErr.message || 'Payment verification failed.',
          },
        })
      })
    return () => {
      active = false
    }
  }, [reference, orderNumberFromQuery, navigate, clearCart, orderTotal, state])

  return (
    <div className="min-h-screen w-full bg-white">
      <Container className="px-3 py-6 sm:px-6 sm:py-8">
        <CheckoutStepper activeStep={2} steps={paymentSteps} />

        <div className="mx-auto mt-2 max-w-2xl rounded-lg border border-[#E5E7EB] bg-white px-5 py-8 shadow-xs sm:px-10 sm:py-10">
          {/* Brand Logo */}
          <div className="mb-6 flex justify-center">
            <BrandLogo variant="light" size="md" tagline="" />
          </div>

          <div className="flex flex-col items-center text-center">
            {/* Animated Shield & Spinner */}
            <div className="relative flex h-24 w-24 items-center justify-center">
              <span
                aria-hidden="true"
                className="animate-se-ripple absolute inset-0 rounded-full bg-[#FF6B1A]/15"
              />
              <div className="animate-se-float relative flex h-20 w-20 items-center justify-center rounded-full bg-[#FFF4EC] ring-1 ring-[#FFE4D1]">
                <Loader2 className="h-9 w-9 animate-spin text-[#FF6B1A]" strokeWidth={2.4} />
              </div>
              <span className="absolute right-0 bottom-0 inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#151B26] text-white ring-2 ring-white">
                <ShieldCheck className="h-4 w-4 text-[#22C55E]" />
              </span>
            </div>

            <h1 className="mt-5 text-2xl font-extrabold tracking-tight text-[#151B26] sm:text-3xl">
              Processing Payment
            </h1>
            <p className="mt-2 max-w-md text-xs leading-relaxed text-[#4B5563] sm:text-sm">
              {statusNote}
            </p>

            {/* Encrypted badge */}
            <div className="mt-5 inline-flex items-center gap-2.5 rounded-md border border-[#E5E7EB] bg-[#F8FAFC] px-4 py-2 text-left">
              <img
                src={paymentAssets.paystack}
                alt="Paystack"
                className="h-4 w-auto object-contain"
              />
              <span className="h-4 w-px bg-[#D1D5DB]" aria-hidden="true" />
              <span className="text-[11px] font-medium text-[#374151]">
                256-bit encrypted verification
              </span>
            </div>

            {reference && (
              <p className="mt-4 font-mono text-[11px] text-[#6B7280]">
                Ref: {reference}
              </p>
            )}
          </div>

          {/* Preview switcher only shown in mock mode */}
          {env.isMockMode ? (
            <div className="mt-7 flex flex-wrap items-center justify-center gap-2 border-t border-[#F1F5F9] pt-4 text-[11px]">
              <span className="text-[#6B7280]">Preview:</span>
              <Link
                to="/payment/success"
                state={{ ...state, orderNumber: state.orderNumber || 'SE202511090842' }}
                className="rounded-sm border border-[#A7F3D0] bg-[#ECFDF5] px-2.5 py-1 font-semibold text-[#15803D] hover:bg-[#D1FAE5]"
              >
                Success Screen
              </Link>
              <Link
                to="/payment/failed"
                state={state}
                className="rounded-sm border border-[#FECACA] bg-[#FEF2F2] px-2.5 py-1 font-semibold text-[#B91C1C] hover:bg-[#FEE2E2]"
              >
                Failed Screen
              </Link>
            </div>
          ) : null}
        </div>

        {/* Order Total Strip */}
        {orderTotal > 0 && (
          <div className="mx-auto mt-3 flex max-w-2xl flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E5E7EB] bg-white px-4 py-3 sm:px-5">
            <div className="flex min-w-0 items-center gap-3">
              <div className="h-11 w-11 shrink-0 overflow-hidden rounded-sm bg-[#F7F8FA]">
                <ImageWithFallback
                  src={state.itemImage ?? ''}
                  alt={itemSummary}
                  className="h-full w-full object-contain p-1"
                />
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-[#151B26] sm:text-sm">
                  {itemSummary}
                </p>
                <p className="text-[11px] text-[#6B7280]">
                  {itemColor} · Qty: {itemCount}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-medium text-[#6B7280] uppercase">Order Total</p>
              <p className="text-lg font-extrabold text-[#FF6B1A]">
                {formatNaira(orderTotal)}
              </p>
            </div>
          </div>
        )}

        <HelpSupportBar />
        <TrustAssuranceStrip />
      </Container>
    </div>
  )
}

export function PaymentSuccessPage() {
  const location = useLocation()
  const state = (location.state as PaymentNavState | null) ?? {}
  const orderNumber = state.orderNumber ?? 'SE202511090842'
  const orderTotal = state.orderTotal ?? 0
  const paymentMethod = state.paymentMethod ?? 'Paystack'

  const handleCopyOrder = async () => {
    try {
      await navigator.clipboard.writeText(orderNumber)
      toast.success(`Copied order #${orderNumber}`)
    } catch {
      toast.info(`Order #: ${orderNumber}`)
    }
  }

  return (
    <div className="min-h-screen w-full bg-white">
      <Container className="px-3 py-6 sm:px-6 sm:py-10">
        <div className="relative mx-auto max-w-2xl overflow-hidden rounded-lg border border-[#E5E7EB] bg-white px-5 py-8 text-center shadow-xs sm:px-10 sm:py-10">
          {/* Celebratory Party Confetti */}
          <PartyConfetti />

          {/* Logo */}
          <div className="relative z-10 mb-5 flex justify-center">
            <BrandLogo variant="light" size="md" tagline="" />
          </div>

          {/* Animated Success Badge */}
          <div className="relative z-10 mx-auto flex h-24 w-24 items-center justify-center">
            <span
              aria-hidden="true"
              className="animate-se-ripple absolute inset-0 rounded-full bg-[#22C55E]/20"
            />
            <span className="animate-se-pop-in relative flex h-18 w-18 items-center justify-center rounded-full bg-[#16A34A] text-white shadow-md ring-4 ring-[#DCFCE7]">
              <Check className="h-9 w-9" strokeWidth={3.2} />
            </span>
          </div>

          <div className="relative z-10">
            <span className="mt-4 inline-flex items-center gap-1 rounded-full bg-[#ECFDF5] px-3 py-1 text-[11px] font-bold text-[#15803D] ring-1 ring-[#A7F3D0]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Order Confirmed</span>
            </span>

            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-[#151B26] sm:text-3xl">
              Payment Successful!
            </h1>
            <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-[#4B5563] sm:text-sm">
              Thank you for shopping with{' '}
              <strong className="text-[#FF6B1A]">ShopEase</strong>. Your order is
              confirmed and a receipt has been sent to your email.
            </p>

            {!state.verified && env.isMockMode ? (
              <p className="mt-2 text-[11px] text-[#9CA3AF]">
                UI preview only — live order confirmation requires backend Paystack verification.
              </p>
            ) : null}

            {/* Clean Summary Card */}
            <div className="mx-auto mt-6 grid max-w-xl grid-cols-1 gap-4 rounded-md border border-[#E5E7EB] bg-[#FAFAFC] p-4 text-left sm:grid-cols-3 sm:divide-x sm:divide-[#E5E7EB]">
              <div className="flex items-center justify-between gap-2 sm:block">
                <p className="text-[11px] font-medium text-[#6B7280]">Order Number</p>
                <div className="mt-0.5 flex items-center gap-1.5">
                  <p className="truncate font-mono text-xs font-extrabold text-[#151B26]">
                    {orderNumber}
                  </p>
                  <button
                    type="button"
                    onClick={handleCopyOrder}
                    aria-label="Copy order number"
                    className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-sm text-[#6B7280] hover:bg-white hover:text-[#FF6B1A]"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 sm:block sm:pl-4">
                <p className="text-[11px] font-medium text-[#6B7280]">Amount Paid</p>
                <p className="mt-0.5 text-base font-extrabold text-[#FF6B1A]">
                  {orderTotal > 0 ? formatNaira(orderTotal) : 'Verified'}
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 sm:block sm:pl-4">
                <p className="text-[11px] font-medium text-[#6B7280]">Payment Method</p>
                <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs font-bold text-[#011B33]">
                  <span className="inline-block h-2 w-2 rounded-full bg-[#00C3F7]" />
                  <span>{paymentMethod}</span>
                </p>
              </div>
            </div>

            {/* Mobile-First Stacked Actions */}
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
              <Link
                to={`/account/orders/${orderNumber}`}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#FF6B1A] px-6 text-sm font-bold text-white transition-colors hover:bg-[#E85A0D] sm:w-auto"
              >
                <ShoppingBag className="h-4 w-4" />
                <span>View Order Details</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to={`/track-order?ref=${encodeURIComponent(orderNumber)}`}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md border border-[#D1D5DB] bg-white px-5 text-sm font-bold text-[#151B26] transition-colors hover:border-[#FF6B1A] hover:text-[#FF6B1A] sm:w-auto"
              >
                <Package className="h-4 w-4" />
                <span>Track Order</span>
              </Link>
              <Link
                to="/"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md border border-[#E5E7EB] bg-[#F8FAFC] px-5 text-sm font-semibold text-[#374151] transition-colors hover:bg-[#F1F5F9] sm:w-auto"
              >
                <Home className="h-4 w-4" />
                <span>Shop More</span>
              </Link>
            </div>
          </div>
        </div>

        <TrustAssuranceStrip />
      </Container>
    </div>
  )
}

export function PaymentFailedPage() {
  const location = useLocation()
  const state = (location.state as PaymentNavState | null) ?? {}

  return (
    <div className="min-h-screen w-full bg-white">
      <Container className="px-3 py-6 sm:px-6 sm:py-10">
        <div className="mx-auto max-w-2xl rounded-lg border border-[#E5E7EB] bg-white px-5 py-8 text-center shadow-xs sm:px-10 sm:py-10">
          {/* Logo */}
          <div className="mb-5 flex justify-center">
            <BrandLogo variant="light" size="md" tagline="" />
          </div>

          {/* Animated Failed Badge */}
          <div className="mx-auto flex h-24 w-24 items-center justify-center">
            <span className="animate-se-shake animate-se-pop-in flex h-18 w-18 items-center justify-center rounded-full bg-[#DC2626] text-white shadow-md ring-4 ring-[#FEE2E2]">
              <X className="h-9 w-9" strokeWidth={3.2} />
            </span>
          </div>

          <span className="mt-4 inline-flex items-center gap-1 rounded-full bg-[#FEF2F2] px-3 py-1 text-[11px] font-bold text-[#B91C1C] ring-1 ring-[#FECACA]">
            <AlertTriangle className="h-3.5 w-3.5" />
            <span>Payment Not Completed</span>
          </span>

          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-[#151B26] sm:text-3xl">
            Payment Failed
          </h1>
          <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-[#4B5563] sm:text-sm">
            {state.errorMessage ||
              'Your transaction could not be completed. No funds have been charged for an unverified order — please try again or use another payment method.'}
          </p>

          {(state.orderNumber || state.reference) && (
            <div className="mx-auto mt-4 inline-flex flex-wrap items-center justify-center gap-x-4 gap-y-1 rounded-md border border-[#E5E7EB] bg-[#F8FAFC] px-4 py-2 font-mono text-[11px] text-[#4B5563]">
              {state.orderNumber && <span>Order: {state.orderNumber}</span>}
              {state.reference && <span>Ref: {state.reference}</span>}
            </div>
          )}

          {/* Support Info */}
          <div className="mx-auto mt-5 flex max-w-lg items-center justify-center gap-2 rounded-md border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#991B1B]">
            <AlertTriangle className="h-4 w-4 shrink-0 text-[#DC2626]" />
            <span>
              Still having trouble?{' '}
              <Link to="/contact-us" className="font-bold text-[#991B1B] underline">
                Contact ShopEase Support
              </Link>
              .
            </span>
          </div>

          {/* Mobile-First Stacked Actions */}
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <Link
              to="/checkout"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#FF6B1A] px-7 text-sm font-bold text-white transition-colors hover:bg-[#E85A0D] sm:w-auto"
            >
              <RotateCw className="h-4 w-4" />
              <span>Try Payment Again</span>
            </Link>
            <Link
              to="/cart"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md border border-[#D1D5DB] bg-white px-6 text-sm font-bold text-[#151B26] transition-colors hover:border-[#FF6B1A] hover:text-[#FF6B1A] sm:w-auto"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Back to Cart</span>
            </Link>
            <Link
              to="/products"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md border border-[#E5E7EB] bg-[#F8FAFC] px-6 text-sm font-semibold text-[#374151] transition-colors hover:bg-[#F1F5F9] sm:w-auto"
            >
              <Home className="h-4 w-4" />
              <span>Continue Shopping</span>
            </Link>
          </div>
        </div>

        <HelpSupportBar />
      </Container>
    </div>
  )
}
