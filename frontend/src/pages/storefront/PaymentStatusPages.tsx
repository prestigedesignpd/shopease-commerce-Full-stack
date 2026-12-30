import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Home,
  Loader2,
  RotateCw,
  ShieldCheck,
  ShoppingBag,
  X,
} from 'lucide-react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { CheckoutStepper } from '../../components/checkout/CheckoutStepper'
import { HelpSupportBar } from '../../components/checkout/HelpSupportBar'
import { TrustAssuranceStrip } from '../../components/checkout/TrustAssuranceStrip'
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

export function PaymentProcessingPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const clearCart = useCartStore((s) => s.clearCart)
  const state = (location.state as PaymentNavState | null) ?? {}
  const reference = searchParams.get('reference') ?? searchParams.get('trxref') ?? state.reference ?? ''
  const orderNumberFromQuery = searchParams.get('order') ?? state.orderNumber ?? ''
  const orderTotal = state.orderTotal ?? 12999
  const itemSummary = state.itemSummary ?? 'ShopEase Order'
  const itemColor = state.itemColor ?? 'Default'
  const itemCount = state.itemCount ?? 1
  const [statusNote, setStatusNote] = useState(
    reference
      ? 'Verifying your Paystack transaction with our server...'
      : 'Please do not close this page. Your payment is being securely processed.'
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
    <Container className="py-8">
      <CheckoutStepper activeStep={2} steps={paymentSteps} />

      {/* Main Processing Card */}
      <div className="mx-auto max-w-3xl rounded-2xl border border-[#EAECF0] bg-white px-6 py-10 shadow-xs sm:px-10">
        <div className="flex flex-col items-center gap-8 sm:flex-row sm:justify-center">
          {/* Clean Payment Shield Vector Illustration */}
          <div className="relative flex h-40 w-40 shrink-0 items-center justify-center rounded-full bg-[#FFF4EC]">
            <div className="flex h-28 w-20 flex-col items-center justify-center rounded-2xl border-4 border-[#1F242D] bg-white shadow-md">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#FF6B1A] text-white">
                <ShoppingBag className="h-4 w-4" />
              </span>
              <span className="mt-1 text-[8px] font-extrabold text-[#1F242D]">
                ShopEase
              </span>
            </div>
            <span className="absolute -right-1 top-3 inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#FF6B1A] text-white shadow-lg ring-4 ring-white">
              <ShieldCheck className="h-6 w-6" />
            </span>
          </div>

          <div className="max-w-sm text-center sm:text-left">
            <h1 className="text-2xl font-extrabold text-[#1F242D] sm:text-3xl">
              Payment Processing...
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-[#4B5563] sm:text-sm">
              {statusNote}
            </p>

            <div className="mt-5 flex justify-center sm:justify-start">
              <Loader2 className="h-10 w-10 animate-spin text-[#FF6B1A]" />
            </div>

            <div className="mt-5 inline-flex items-center gap-2 rounded-xl border border-[#FFE4D1] bg-[#FFF4EC] px-4 py-2 text-left">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#FF6B1A]" />
              <div className="text-[11px]">
                <p className="font-bold text-[#1F242D]">
                  Your payment is secure and encrypted
                </p>
                <p className="text-[#6B7280]">Powered by Paystack</p>
              </div>
            </div>
          </div>
        </div>

        {/* Preview switcher only shown in mock mode */}
        {env.isMockMode ? (
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2 border-t border-[#F3F4F6] pt-4 text-[11px]">
            <span className="text-[#6B7280]">UI Preview:</span>
            <Link
              to="/payment/success"
              state={{ ...state, orderNumber: 'SE202511090842' }}
              className="rounded-md border border-[#A7F3D0] bg-[#ECFDF5] px-2.5 py-1 font-semibold text-[#15803D] hover:bg-[#D1FAE5]"
            >
              Preview Success Screen
            </Link>
            <Link
              to="/payment/failed"
              state={state}
              className="rounded-md border border-[#FECACA] bg-[#FEF2F2] px-2.5 py-1 font-semibold text-[#B91C1C] hover:bg-[#FEE2E2]"
            >
              Preview Failed Screen
            </Link>
          </div>
        ) : null}
      </div>

      {/* Order Total Strip */}
      <div className="mx-auto mt-4 flex max-w-3xl flex-wrap items-center justify-between gap-4 rounded-xl border border-[#EAECF0] bg-white px-5 py-3.5 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 overflow-hidden rounded-lg bg-[#F7F8FA]">
            <ImageWithFallback
              src={state.itemImage ?? ''}
              alt={itemSummary}
              className="h-full w-full object-contain p-1"
            />
          </div>
          <div>
            <p className="text-xs font-bold text-[#1F242D] sm:text-sm">{itemSummary}</p>
            <p className="text-[11px] text-[#6B7280]">
              Colour: {itemColor} · Qty: {itemCount}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <span className="hidden text-xs text-[#6B7280] sm:inline">Order Total:</span>
          <span className="text-xl font-extrabold text-[#FF6B1A]">
            {formatNaira(orderTotal)}
          </span>
        </div>
      </div>

      <HelpSupportBar />
      <TrustAssuranceStrip />
    </Container>
  )
}

export function PaymentSuccessPage() {
  const location = useLocation()
  const state = (location.state as PaymentNavState | null) ?? {}
  const orderNumber = state.orderNumber ?? 'SE202511090842'
  const orderTotal = state.orderTotal ?? 12999
  const paymentMethod = state.paymentMethod ?? 'Paystack'

  return (
    <Container className="py-10">
      <div className="mx-auto max-w-2xl text-center">
        {/* Green Check Icon with subtle celebratory rings */}
        <div className="relative mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-[#22C55E]/15">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#22C55E] text-white shadow-lg">
            <Check className="h-9 w-9" strokeWidth={3} />
          </span>
        </div>

        <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-[#1F242D]">
          Payment Successful!
        </h1>
        <p className="mt-2 text-sm text-[#4B5563]">
          Your payment has been processed successfully.
          <span className="mt-0.5 block">
            Thank you for shopping with{' '}
            <strong className="text-[#FF6B1A]">ShopEase</strong>!
          </span>
        </p>

        {!state.verified && env.isMockMode ? (
          <p className="mt-2 text-[11px] text-[#9CA3AF]">
            UI preview only — live order confirmation requires backend Paystack verification.
          </p>
        ) : null}

        {/* 3-Column Order Meta Card */}
        <div className="mx-auto mt-6 grid max-w-xl grid-cols-1 gap-4 rounded-2xl border border-[#EAECF0] bg-white p-5 text-left shadow-xs sm:grid-cols-3 sm:divide-x sm:divide-[#EAECF0]">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF4EC] text-[#FF6B1A]">
              <ShoppingBag className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] text-[#6B7280]">Order Number</p>
              <p className="truncate text-xs font-extrabold text-[#1F242D]">
                {orderNumber}
              </p>
            </div>
          </div>

          <div className="sm:pl-4">
            <p className="text-[11px] text-[#6B7280]">Payment Amount</p>
            <p className="text-lg font-extrabold text-[#FF6B1A]">
              {formatNaira(orderTotal)}
            </p>
          </div>

          <div className="sm:pl-4">
            <p className="text-[11px] text-[#6B7280]">Payment Method</p>
            <p className="inline-flex items-center gap-1.5 text-sm font-bold text-[#011B33]">
              <span className="inline-block h-2.5 w-2.5 rounded-xs bg-[#00C3F7]" />
              {paymentMethod}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            to={`/account/orders/${orderNumber}`}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#FF6B1A] px-6 text-sm font-bold text-white shadow-xs transition-colors hover:bg-[#E85A0D]"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>View Order Details</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/"
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-[#D1D5DB] bg-white px-6 text-sm font-bold text-[#1F242D] transition-colors hover:border-[#FF6B1A] hover:text-[#FF6B1A]"
          >
            <Home className="h-4 w-4" />
            <span>Continue Shopping</span>
          </Link>
        </div>
      </div>

      <TrustAssuranceStrip />
    </Container>
  )
}

export function PaymentFailedPage() {
  const location = useLocation()
  const state = (location.state as PaymentNavState | null) ?? {}
  return (
    <Container className="py-10">
      <div className="mx-auto max-w-2xl rounded-2xl border border-[#EAECF0] bg-white px-6 py-10 text-center shadow-xs sm:px-10">
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-[#EF4444]/15">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#EF4444] text-white shadow-lg">
            <X className="h-9 w-9" strokeWidth={3} />
          </span>
        </div>

        <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-[#1F242D]">
          Payment Failed!
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-[#4B5563]">
          {state.errorMessage ||
            'Unfortunately, your payment could not be processed. Please try again or choose another payment method.'}
        </p>

        {/* Alert Pill */}
        <div className="mx-auto mt-5 flex max-w-lg items-center justify-center gap-2 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#991B1B]">
          <AlertTriangle className="h-4 w-4 shrink-0 text-[#DC2626]" />
          <span>
            If you continue to experience issues, please{' '}
            <Link to="/contact-us" className="font-bold text-[#C24405] underline">
              contact our support team
            </Link>
            .
          </span>
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/checkout"
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#FF6B1A] px-7 text-sm font-bold text-white shadow-xs transition-colors hover:bg-[#E85A0D]"
          >
            <RotateCw className="h-4 w-4" />
            <span>Try Again</span>
          </Link>
          <Link
            to="/products"
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-[#D1D5DB] bg-white px-7 text-sm font-bold text-[#1F242D] transition-colors hover:border-[#FF6B1A] hover:text-[#FF6B1A]"
          >
            <Home className="h-4 w-4" />
            <span>Continue Shopping</span>
          </Link>
        </div>
      </div>

      <HelpSupportBar />
    </Container>
  )
}
