import { useEffect, useState, type FormEvent } from 'react'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Package,
  Phone,
  Search,
  Share2,
  ShoppingBag,
} from 'lucide-react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { Container } from '../../components/common/Container'
import { ImageWithFallback } from '../../components/common/ImageWithFallback'
import { type MockOrder } from '../../data/mock/orders.mock'
import { useOrderStore } from '../../stores/order.store'
import { formatNaira } from '../../utils/currency'

interface TrackingStep {
  id: string
  label: string
  time: string
  location: string
  description: string
  state: 'completed' | 'active' | 'pending'
}

function findOrderByQuery(orders: readonly MockOrder[], query: string): MockOrder | undefined {
  const normalized = query.trim().toLowerCase().replace(/^#/, '')
  if (!normalized) return undefined
  return orders.find(
    (o) =>
      o.orderNumber.toLowerCase() === normalized ||
      o.trackingNumber.toLowerCase() === normalized ||
      o.paymentRef.toLowerCase() === normalized
  )
}

function buildSteps(order: MockOrder): TrackingStep[] {
  const isDelivered = order.status === 'DELIVERED'
  const isProcessing = order.status === 'PROCESSING'
  const isCancelled = order.status === 'CANCELLED'

  return [
    {
      id: 'placed',
      label: 'Order Confirmed',
      time: `${order.displayDate} · ${order.displayTime}`,
      location: 'ShopEase Online',
      description: `Payment verified via ${order.paymentMethod} (${order.paymentRef}).`,
      state: 'completed',
    },
    {
      id: 'processing',
      label: 'Warehouse Processing',
      time: isCancelled ? 'Cancelled before dispatch' : `${order.displayDate} · 3:00 PM`,
      location: 'Fulfilment Hub',
      description: isCancelled
        ? 'Order was cancelled before handoff to carrier.'
        : 'Items inspected, packed, and labeled for shipment.',
      state: isProcessing ? 'active' : isCancelled ? 'pending' : 'completed',
    },
    {
      id: 'shipped',
      label: 'Dispatched & In Transit',
      time: isProcessing || isCancelled ? 'Pending' : 'Nov 10, 2025 · 10:15 AM',
      location: isProcessing ? 'Awaiting carrier' : 'Lagos Sorting Facility',
      description: isProcessing
        ? 'Scheduled for carrier pickup.'
        : isCancelled
          ? 'Not dispatched.'
          : `Handed over to ${order.courier} (Ref: ${order.trackingNumber}).`,
      state: isDelivered ? 'completed' : isProcessing || isCancelled ? 'pending' : 'active',
    },
    {
      id: 'out-for-delivery',
      label: 'Out for Delivery',
      time: isDelivered ? 'Nov 11, 2025 · 9:30 AM' : isCancelled ? '—' : 'Estimated next step',
      location: order.shippingAddress.cityState,
      description: isDelivered
        ? 'Courier departed local hub for doorstep drop-off.'
        : 'Will update when assigned to a local rider.',
      state: isDelivered ? 'completed' : 'pending',
    },
    {
      id: 'delivered',
      label: 'Delivered',
      time: isDelivered ? 'Nov 11, 2025 · 1:20 PM' : isCancelled ? '—' : 'Pending delivery',
      location: order.shippingAddress.cityState,
      description: isDelivered
        ? `Delivered to ${order.shippingAddress.fullName}.`
        : 'Awaiting final recipient confirmation.',
      state: isDelivered ? 'active' : 'pending',
    },
  ]
}

export function TrackOrderPage() {
  const { orderNumber } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()

  const isStandalone = !location.pathname.startsWith('/account/')
  const urlRef = orderNumber ?? searchParams.get('ref') ?? ''
  const orders = useOrderStore((s) => s.orders)

  const [trackingInput, setTrackingInput] = useState(urlRef)
  const [selectedOrder, setSelectedOrder] = useState<MockOrder | null>(() => {
    if (urlRef) return findOrderByQuery(orders, urlRef) ?? null
    return isStandalone ? null : orders[1] ?? orders[0] ?? null
  })
  const [lookupError, setLookupError] = useState(() =>
    urlRef && !findOrderByQuery(orders, urlRef)
      ? `No shipment found for "${urlRef}". Verify your order number, tracking number, or payment reference.`
      : ''
  )
  const [isSearching, setIsSearching] = useState(false)

  useEffect(() => {
    if (!urlRef) return
    const match = findOrderByQuery(orders, urlRef)
    setTrackingInput(urlRef)
    setSelectedOrder(match ?? null)
    setLookupError(
      match
        ? ''
        : `No shipment found for "${urlRef}". Verify your order number, tracking number, or payment reference.`
    )
  }, [urlRef, orders])

  const performLookup = (rawQuery: string) => {
    const trimmed = rawQuery.trim()
    if (!trimmed) {
      setLookupError('Please enter an order number, tracking number, or payment reference.')
      return
    }
    setIsSearching(true)
    setLookupError('')

    window.setTimeout(() => {
      const match = findOrderByQuery(orders, trimmed)
      setIsSearching(false)
      if (!match) {
        setSelectedOrder(null)
        setLookupError(
          `No shipment found for "${trimmed}". Check for typos and try again.`
        )
        return
      }
      setSelectedOrder(match)
      if (isStandalone) {
        setSearchParams({ ref: match.trackingNumber }, { replace: true })
      } else {
        navigate(`/account/orders/${match.orderNumber}/track`, { replace: true })
      }
    }, 180)
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    performLookup(trackingInput)
  }

  const handleCopy = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value)
      toast.success(`${label} copied`)
    } catch {
      toast.info(`${label}: ${value}`)
    }
  }

  const handleShareLink = () => {
    if (!selectedOrder) return
    const url = `${window.location.origin}/track-order?ref=${encodeURIComponent(
      selectedOrder.trackingNumber
    )}`
    void handleCopy(url, 'Tracking link')
  }

  const order = selectedOrder
  const steps = order ? buildSteps(order) : []
  const completedSteps = steps.filter((s) => s.state === 'completed' || (s.state === 'active' && order?.status === 'DELIVERED')).length
  const progressPct = steps.length > 0 ? Math.round((completedSteps / steps.length) * 100) : 0
  const isDelivered = order?.status === 'DELIVERED'
  const isProcessing = order?.status === 'PROCESSING'
  const isCancelled = order?.status === 'CANCELLED'

  const content = (
    <div className="space-y-4">
      <Link
        to={isStandalone ? '/' : '/account/orders'}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4B5563] transition-colors hover:text-[#FF6B1A]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>{isStandalone ? 'Back to Store' : 'Back to My Orders'}</span>
      </Link>

      {/* Search Card */}
      <section className="rounded-md border border-[#E5E7EB] bg-white p-4 sm:p-5">
        <h1 className="text-lg font-semibold tracking-tight text-[#111827]">
          Track Order
        </h1>
        <p className="mt-0.5 text-xs text-[#6B7280]">
          Look up live shipment status using your order number, tracking number, or payment reference.
        </p>

        <form onSubmit={handleSubmit} className="mt-3.5 flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]"
              aria-hidden="true"
            />
            <input
              type="text"
              value={trackingInput}
              onChange={(e) => {
                setTrackingInput(e.target.value)
                if (lookupError) setLookupError('')
              }}
              placeholder="Order #, tracking #, or payment ref"
              aria-label="Order number, tracking number, or payment reference"
              className="h-9.5 w-full rounded-sm border border-[#D1D5DB] bg-[#F8FAFC] pr-3 pl-9 text-xs text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={isSearching}
            className="inline-flex h-9.5 shrink-0 items-center justify-center rounded-sm bg-[#FF6B1A] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#E85A0D] disabled:opacity-60"
          >
            {isSearching ? 'Searching...' : 'Track Package'}
          </button>
        </form>

        {lookupError && (
          <div
            role="alert"
            className="mt-3 flex items-start gap-2 rounded-sm border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs text-[#B91C1C]"
          >
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{lookupError}</span>
          </div>
        )}
      </section>

      {/* Empty / Lookup Hint when standalone with no active selection */}
      {!order && !lookupError && (
        <section className="rounded-md border border-[#E5E7EB] bg-white p-4 sm:p-5">
          <h2 className="mb-3 text-xs font-semibold tracking-wide text-[#4B5563] uppercase">
            Your Recent Shipments
          </h2>
          <ul className="divide-y divide-[#F1F5F9]">
            {orders.slice(0, 5).map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-[#111827]">#{item.orderNumber}</p>
                  <p className="text-[11px] text-[#6B7280]">
                    {item.displayDate} · {item.courier}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-medium text-[#374151]">{item.status}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setTrackingInput(item.trackingNumber)
                      performLookup(item.trackingNumber)
                    }}
                    className="rounded-sm border border-[#E5E7EB] bg-white px-3 py-1 text-[11px] font-medium text-[#111827] hover:border-[#FF6B1A] hover:text-[#FF6B1A]"
                  >
                    Track
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Active Order Tracking Details */}
      {order && (
        <>
          {/* Summary + Actions + Progress Bar */}
          <section className="rounded-md border border-[#E5E7EB] bg-[#F8FAFC] p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-xs sm:flex sm:flex-wrap sm:items-center">
                <div>
                  <p className="text-[10.5px] text-[#64748B]">Order #</p>
                  <p className="font-semibold text-[#111827]">#{order.orderNumber}</p>
                </div>
                <div>
                  <p className="text-[10.5px] text-[#64748B]">Tracking #</p>
                  <button
                    type="button"
                    onClick={() => void handleCopy(order.trackingNumber, 'Tracking number')}
                    className="inline-flex items-center gap-1 font-mono font-semibold text-[#1D4ED8] hover:underline"
                  >
                    <span>{order.trackingNumber}</span>
                    <Copy className="h-3 w-3" />
                  </button>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <p className="text-[10.5px] text-[#64748B]">Courier</p>
                  <p className="font-semibold text-[#111827]">{order.courier}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center rounded-sm px-2.5 py-1 text-[11px] font-semibold ${
                    isDelivered
                      ? 'bg-[#ECFDF5] text-[#047857]'
                      : isCancelled
                        ? 'bg-[#FEF2F2] text-[#B91C1C]'
                        : isProcessing
                          ? 'bg-[#F5F3FF] text-[#6D28D9]'
                          : 'bg-[#EFF6FF] text-[#1D4ED8]'
                  }`}
                >
                  {isDelivered
                    ? 'Delivered'
                    : isCancelled
                      ? 'Cancelled'
                      : isProcessing
                        ? 'Processing'
                        : 'In Transit'}
                </span>
                <button
                  type="button"
                  onClick={handleShareLink}
                  aria-label="Copy shareable tracking link"
                  className="inline-flex h-7 items-center gap-1 rounded-sm border border-[#D1D5DB] bg-white px-2.5 text-[11px] font-medium text-[#374151] hover:border-[#FF6B1A] hover:text-[#FF6B1A]"
                >
                  <Share2 className="h-3 w-3" />
                  <span className="hidden sm:inline">Share</span>
                </button>
              </div>
            </div>

            {/* Linear Progress Bar */}
            <div className="mt-4">
              <div className="mb-1 flex items-center justify-between text-[11px] text-[#64748B]">
                <span>Fulfilment progress</span>
                <span className="font-semibold text-[#111827]">{progressPct}%</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    isCancelled ? 'bg-[#EF4444]' : isDelivered ? 'bg-[#10B981]' : 'bg-[#FF6B1A]'
                  }`}
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          </section>

          {/* Milestone Timeline */}
          <section className="rounded-md border border-[#E5E7EB] bg-white p-4 sm:p-5">
            <h2 className="mb-4 text-xs font-semibold tracking-wide text-[#4B5563] uppercase">
              Shipment Events
            </h2>

            <ol className="relative space-y-4">
              {steps.map((step, idx) => {
                const isLast = idx === steps.length - 1
                return (
                  <li key={step.id} className="relative flex items-start gap-3">
                    {!isLast && (
                      <span
                        aria-hidden="true"
                        className={`absolute top-6 left-[11px] h-[calc(100%+4px)] w-[2px] ${
                          step.state === 'completed'
                            ? 'bg-[#111827]'
                            : step.state === 'active'
                              ? 'bg-[#FF6B1A]'
                              : 'bg-[#E5E7EB]'
                        }`}
                      />
                    )}

                    <span
                      className={`relative z-10 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-white ${
                        step.state === 'active'
                          ? isDelivered
                            ? 'bg-[#10B981] ring-4 ring-[#10B981]/15'
                            : 'bg-[#FF6B1A] ring-4 ring-[#FF6B1A]/15'
                          : step.state === 'completed'
                            ? 'bg-[#111827]'
                            : 'bg-[#D1D5DB]'
                      }`}
                    >
                      {step.state === 'completed' || (step.state === 'active' && isDelivered) ? (
                        <Check className="h-3.5 w-3.5" strokeWidth={2.75} />
                      ) : (
                        <span className="h-1.5 w-1.5 rounded-full bg-white" />
                      )}
                    </span>

                    <div className="flex flex-1 flex-col justify-between gap-0.5 sm:flex-row sm:items-start">
                      <div>
                        <p
                          className={`text-xs font-semibold ${
                            step.state === 'active'
                              ? isDelivered
                                ? 'text-[#047857]'
                                : 'text-[#FF6B1A]'
                              : step.state === 'pending'
                                ? 'text-[#6B7280]'
                                : 'text-[#111827]'
                          }`}
                        >
                          {step.label}
                        </p>
                        <p className="text-[11px] text-[#4B5563]">{step.description}</p>
                        <p className="text-[10.5px] text-[#9CA3AF]">{step.location}</p>
                      </div>
                      <p className="shrink-0 text-[11px] text-[#64748B] sm:text-right">
                        {step.time}
                      </p>
                    </div>
                  </li>
                )
              })}
            </ol>
          </section>

          {/* Bottom 2-Column Info */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <section className="rounded-md border border-[#E5E7EB] bg-white p-4">
              <h2 className="mb-3 text-xs font-semibold tracking-wide text-[#4B5563] uppercase">
                Delivery Details
              </h2>
              <dl className="space-y-2 text-xs">
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-[#6B7280]">Recipient</dt>
                  <dd className="text-right font-medium text-[#111827]">
                    {order.shippingAddress.fullName}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-[#6B7280]">Destination</dt>
                  <dd className="max-w-[240px] text-right text-[#374151]">
                    {order.shippingAddress.cityState}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="inline-flex items-center gap-1.5 text-[#6B7280]">
                    <Package className="h-3.5 w-3.5" />
                    Tracking #
                  </dt>
                  <dd className="font-mono font-medium text-[#111827]">
                    {order.trackingNumber}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="inline-flex items-center gap-1.5 text-[#6B7280]">
                    <Phone className="h-3.5 w-3.5" />
                    Support
                  </dt>
                  <dd className="font-medium text-[#111827]">
                    <a href="tel:08034567890" className="hover:text-[#FF6B1A]">
                      0803 456 7890
                    </a>
                  </dd>
                </div>
              </dl>
            </section>

            <section className="rounded-md border border-[#E5E7EB] bg-white p-4">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#4B5563] uppercase">
                  <ShoppingBag className="h-3.5 w-3.5" />
                  <span>Items ({order.items.length})</span>
                </h2>
                <Link
                  to={`/account/orders/${order.orderNumber}`}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[#FF6B1A] hover:underline"
                >
                  <span>Order details</span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex shrink-0 items-center gap-1.5">
                  {order.items.slice(0, 3).map((item) => (
                    <div
                      key={item.productId}
                      className="h-11 w-11 overflow-hidden rounded-sm border border-[#EEF0F4] bg-[#F8FAFC] p-1"
                    >
                      <ImageWithFallback
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-contain"
                      />
                    </div>
                  ))}
                </div>
                {order.items[0] && (
                  <div className="min-w-0 flex-1 text-xs">
                    <p className="truncate font-medium text-[#111827]">
                      {order.items[0].name}
                    </p>
                    <p className="text-[11px] text-[#6B7280]">
                      Qty: {order.items[0].quantity}
                    </p>
                  </div>
                )}
                <span className="shrink-0 text-sm font-semibold text-[#111827]">
                  {formatNaira(order.totalAmount)}
                </span>
              </div>
            </section>
          </div>
        </>
      )}

      <p className="text-[11px] text-[#9CA3AF]">
        Preview tracking uses sample order records until live backend carrier webhooks are connected.
      </p>
    </div>
  )

  if (isStandalone) {
    return (
      <div className="min-h-screen w-full bg-white py-6 sm:py-8">
        <Container className="max-w-4xl">{content}</Container>
      </div>
    )
  }

  return content
}
