import { useEffect, useMemo, useState } from 'react'
import {
  Calendar,
  CheckCircle2,
  Clock,
  Eye,
  Package,
  RotateCw,
  Search,
  Truck,
  X,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { ImageWithFallback } from '../../components/common/ImageWithFallback'
import { env } from '../../config/env'
import {
  type MockOrder,
  type OrderStatus,
} from '../../data/mock/orders.mock'
import { mockProducts } from '../../data/mock/products.mock'
import { ordersApi } from '../../services/api/orders.api'
import { useCartStore } from '../../stores/cart.store'
import { useOrderStore } from '../../stores/order.store'
import type { NormalizedApiError } from '../../types/api'
import { formatNaira } from '../../utils/currency'

type TabValue = 'ALL' | OrderStatus

const statusConfig: Record<
  OrderStatus,
  { label: string; badgeClass: string; icon: typeof CheckCircle2 }
> = {
  DELIVERED: {
    label: 'Delivered',
    badgeClass: 'bg-[#ECFDF5] text-[#047857] ring-1 ring-[#A7F3D0]',
    icon: CheckCircle2,
  },
  SHIPPED: {
    label: 'Shipped',
    badgeClass: 'bg-[#EFF6FF] text-[#1D4ED8] ring-1 ring-[#BFDBFE]',
    icon: Truck,
  },
  PROCESSING: {
    label: 'Processing',
    badgeClass: 'bg-[#F5F3FF] text-[#6D28D9] ring-1 ring-[#DDD6FE]',
    icon: Clock,
  },
  CANCELLED: {
    label: 'Cancelled',
    badgeClass: 'bg-[#FEF2F2] text-[#B91C1C] ring-1 ring-[#FECACA]',
    icon: X,
  },
}

function mapApiOrderStatus(raw?: string): OrderStatus {
  if (raw === 'delivered') return 'DELIVERED'
  if (raw === 'shipped' || raw === 'partially_shipped') return 'SHIPPED'
  if (raw === 'cancelled' || raw === 'refunded') return 'CANCELLED'
  return 'PROCESSING'
}

export function MyOrdersPage() {
  const [activeTab, setActiveTab] = useState<TabValue>('ALL')
  const [searchQuery, setSearchQuery] = useState('')
  const addItem = useCartStore((state) => state.addItem)
  const localOrders = useOrderStore((state) => state.orders)
  const localCancelOrder = useOrderStore((state) => state.cancelOrder)
  const [liveOrders, setLiveOrders] = useState<MockOrder[] | null>(null)

  useEffect(() => {
    if (!env.isApiMode) return
    let active = true
    ordersApi
      .listOrders()
      .then((rows) => {
        if (!active) return
        const mapped = (
          rows as Array<{
            id: string
            order_number: string
            tracking_number?: string | null
            status?: string
            placed_at?: string
            total_kobo?: number
            shipping_address_snapshot?: { fullName?: string; street?: string; city?: string; state?: string; phone?: string } | null
            items?: Array<{
              product_id?: string
              name_snapshot?: string
              image_snapshot?: string | null
              variant_snapshot?: string | null
              quantity?: number
              unit_price_kobo?: number
            }>
          }>
        ).map((o) => {
          const addr = o.shipping_address_snapshot ?? {}
          const placed = o.placed_at ? new Date(o.placed_at) : new Date()
          const displayDate = placed.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
          const displayTime = placed.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
          return {
            id: o.id,
            customerId: '',
            orderNumber: o.order_number,
            trackingNumber: o.tracking_number ?? o.order_number,
            courier: 'Speedaf Express',
            placedAt: placed.toISOString(),
            displayDate,
            displayTime,
            status: mapApiOrderStatus(o.status),
            totalAmount: Number(o.total_kobo ?? 0) / 100,
            paymentMethod: 'Paystack',
            paymentStatus: 'PAID',
            paymentRef: o.order_number,
            milestones: [],
            shippingAddress: {
              fullName: addr.fullName ?? 'Customer',
              street: addr.street ?? '',
              cityState: [addr.city, addr.state].filter(Boolean).join(', ') || 'Nigeria',
              phone: addr.phone ?? '',
            },
            items: (o.items ?? []).map((i) => ({
              productId: i.product_id ?? '',
              name: i.name_snapshot ?? 'Product',
              subtitle: '',
              slug: '',
              image: i.image_snapshot ?? '',
              color: i.variant_snapshot ?? 'Default',
              quantity: Number(i.quantity ?? 1),
              unitPrice: Number(i.unit_price_kobo ?? 0) / 100,
            })),
          } satisfies MockOrder
        })
        setLiveOrders(mapped)
      })
      .catch(() => {
        setLiveOrders([])
      })
    return () => {
      active = false
    }
  }, [])

  const orders = env.isApiMode && liveOrders !== null ? liveOrders : localOrders

  const cancelOrder = async (orderNumber: string) => {
    if (env.isApiMode) {
      try {
        await ordersApi.cancelOrder(orderNumber)
        setLiveOrders((prev) =>
          (prev ?? []).map((o) => (o.orderNumber === orderNumber ? { ...o, status: 'CANCELLED' } : o))
        )
        toast.success(`Order #${orderNumber} cancelled.`)
      } catch (err) {
        const apiErr = err as NormalizedApiError
        toast.error(apiErr.message || 'Unable to cancel this order.')
      }
      return
    }
    localCancelOrder(orderNumber)
  }

  const counts = useMemo(() => {
    return {
      ALL: orders.length,
      PROCESSING: orders.filter((o) => o.status === 'PROCESSING').length,
      SHIPPED: orders.filter((o) => o.status === 'SHIPPED').length,
      DELIVERED: orders.filter((o) => o.status === 'DELIVERED').length,
      CANCELLED: orders.filter((o) => o.status === 'CANCELLED').length,
    }
  }, [orders])

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      if (activeTab !== 'ALL' && order.status !== activeTab) return false
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase()
        const matchesNumber = order.orderNumber.toLowerCase().includes(q)
        const matchesTracking = order.trackingNumber.toLowerCase().includes(q)
        const matchesItem = order.items.some((i) => i.name.toLowerCase().includes(q))
        return matchesNumber || matchesTracking || matchesItem
      }
      return true
    })
  }, [orders, activeTab, searchQuery])

  const handleBuyAgain = (order: MockOrder) => {
    for (const item of order.items) {
      const prod = mockProducts.find((p) => p.id === item.productId)
      if (prod) {
        addItem(prod, item.quantity, { selectedColor: item.color, openDrawer: true })
      }
    }
    toast.success(`Added items from #${order.orderNumber} to cart`)
  }

  const tabs: { value: TabValue; label: string }[] = [
    { value: 'ALL', label: `All Orders (${counts.ALL})` },
    { value: 'PROCESSING', label: `Processing (${counts.PROCESSING})` },
    { value: 'SHIPPED', label: `Shipped (${counts.SHIPPED})` },
    { value: 'DELIVERED', label: `Delivered (${counts.DELIVERED})` },
    { value: 'CANCELLED', label: `Cancelled (${counts.CANCELLED})` },
  ]

  return (
    <div>
      {/* Header + Search */}
      <div className="mb-3.5 flex flex-col justify-between gap-2.5 sm:flex-row sm:items-center">
        <div className="flex items-baseline gap-2">
          <h1 className="text-lg font-semibold tracking-tight text-[#111827]">
            My Orders
          </h1>
          <span className="text-xs text-[#6B7280]">({filteredOrders.length})</span>
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#9CA3AF]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search order # or item..."
            className="h-8.5 w-full rounded-sm border border-[#D1D5DB] bg-white pr-3 pl-8 text-xs text-[#1F242D] placeholder:text-[#9CA3AF] focus:border-[#FF6B1A] focus:outline-none"
          />
        </div>
      </div>

      {/* Status Tabs */}
      <div className="no-scrollbar mb-3.5 flex gap-1.5 overflow-x-auto border-b border-[#F1F5F9] pb-2">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.value
          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => setActiveTab(tab.value)}
              className={`shrink-0 rounded-sm border px-3 py-1.5 text-[11.5px] font-medium transition-colors ${
                isActive
                  ? 'border-[#111827] bg-[#111827] text-white'
                  : 'border-[#E5E7EB] bg-white text-[#4B5563] hover:border-[#FF6B1A] hover:text-[#FF6B1A]'
              }`}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* Orders List — compact professional rows */}
      <div className="space-y-2.5">
        {filteredOrders.length === 0 ? (
          <div className="rounded-md border border-dashed border-[#D1D5DB] bg-white p-10 text-center">
            <Package className="mx-auto mb-2 h-7 w-7 text-[#9CA3AF]" />
            <p className="text-sm font-semibold text-[#1F242D]">No orders found</p>
            <p className="mt-1 text-xs text-[#6B7280]">
              Try selecting a different status tab or clearing your search.
            </p>
          </div>
        ) : (
          filteredOrders.map((order) => {
            const cfg = statusConfig[order.status]
            const StatusIcon = cfg.icon
            const extraCount = Math.max(0, order.items.length - 3)
            const firstItem = order.items[0]

            return (
              <article
                key={order.id}
                className="overflow-hidden rounded-md border border-[#E5E7EB] bg-white transition-colors hover:border-[#CBD5E1]"
              >
                {/* Compact Header Bar */}
                <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-1.5 border-b border-[#F1F5F9] bg-[#F8FAFC] px-3.5 py-2">
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[11.5px]">
                    <span className="font-semibold text-[#111827]">
                      #{order.orderNumber}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#64748B]">
                      <Calendar className="h-3 w-3" />
                      {order.displayDate}
                    </span>
                    <span className="hidden font-mono text-[11px] text-[#64748B] md:inline">
                      {order.trackingNumber}
                    </span>
                    <span className="font-semibold text-[#111827]">
                      {formatNaira(order.totalAmount)}
                    </span>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-medium ${cfg.badgeClass}`}
                  >
                    <StatusIcon className="h-3 w-3" />
                    {cfg.label}
                  </span>
                </div>

                {/* Compact Body */}
                <div className="flex flex-col gap-3 px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-center gap-3">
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
                      {extraCount > 0 && (
                        <span className="inline-flex h-11 w-8 items-center justify-center rounded-sm border border-[#E5E7EB] bg-[#F8FAFC] text-[10.5px] font-medium text-[#475569]">
                          +{extraCount}
                        </span>
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-[#111827]">
                        {firstItem?.name}
                      </p>
                      <p className="text-[11px] text-[#64748B]">
                        {order.items.length}{' '}
                        {order.items.length === 1 ? 'item' : 'items'}
                      </p>
                    </div>
                  </div>

                  {/* Compact Action Buttons */}
                  <div className="flex shrink-0 items-center gap-2">
                    <Link
                      to={`/account/orders/${order.orderNumber}`}
                      className="inline-flex h-8 items-center justify-center gap-1.5 rounded-sm bg-[#111827] px-3 text-[11px] font-medium text-white transition-colors hover:bg-[#1F2937]"
                    >
                      <Eye className="h-3 w-3" />
                      <span>View</span>
                    </Link>

                    {order.status === 'DELIVERED' ? (
                      <button
                        type="button"
                        onClick={() => handleBuyAgain(order)}
                        className="inline-flex h-8 items-center justify-center gap-1.5 rounded-sm border border-[#FF6B1A] bg-[#FFF4EC] px-3 text-[11px] font-medium text-[#FF6B1A] transition-colors hover:bg-[#FF6B1A] hover:text-white"
                      >
                        <RotateCw className="h-3 w-3" />
                        <span>Buy Again</span>
                      </button>
                    ) : order.status === 'SHIPPED' ? (
                      <Link
                        to={`/account/orders/${order.orderNumber}/track`}
                        className="inline-flex h-8 items-center justify-center gap-1.5 rounded-sm border border-[#2563EB] bg-[#EFF6FF] px-3 text-[11px] font-medium text-[#1D4ED8] transition-colors hover:bg-[#2563EB] hover:text-white"
                      >
                        <Truck className="h-3 w-3" />
                        <span>Track</span>
                      </Link>
                    ) : order.status === 'CANCELLED' ? null : (
                      <button
                        type="button"
                        onClick={() => {
                          cancelOrder(order.id)
                          toast.success(`Order #${order.orderNumber} cancelled`)
                        }}
                        className="inline-flex h-8 items-center justify-center gap-1 rounded-sm border border-[#E5E7EB] bg-white px-3 text-[11px] font-medium text-[#475569] transition-colors hover:border-[#DC2626] hover:text-[#DC2626]"
                      >
                        <X className="h-3 w-3" />
                        <span>Cancel</span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            )
          })
        )}
      </div>
    </div>
  )
}
