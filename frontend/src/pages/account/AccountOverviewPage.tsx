import { useEffect, useState } from 'react'
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Heart,
  Lock,
  MapPin,
  Package,
  ShoppingBag,
  Star,
  Truck,
  UserCog,
  Zap,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { ImageWithFallback } from '../../components/common/ImageWithFallback'
import { env } from '../../config/env'
import { type OrderStatus } from '../../data/mock/orders.mock'
import { accountApi } from '../../services/api/account.api'
import { useAuthStore } from '../../stores/auth.store'
import { useOrderStore } from '../../stores/order.store'
import { useWishlistStore } from '../../stores/wishlist.store'
import { formatNaira } from '../../utils/currency'

const statusBadgeStyles: Record<OrderStatus, string> = {
  DELIVERED: 'bg-[#ECFDF5] text-[#15803D]',
  SHIPPED: 'bg-[#EDE9FE] text-[#6D28D9]',
  PROCESSING: 'bg-[#DBEAFE] text-[#1D4ED8]',
  CANCELLED: 'bg-[#FEF2F2] text-[#B91C1C]',
}

export function AccountOverviewPage() {
  const user = useAuthStore((s) => s.user)
  const orders = useOrderStore((s) => s.orders)
  const localWishlistCount = useWishlistStore((state) => state.productIds.length)
  const [liveOverview, setLiveOverview] = useState<{
    totalOrders: number
    inTransitOrders: number
    wishlistCount: number
    reviewCount: number
    unreadNotifications: number
  } | null>(null)

  useEffect(() => {
    if (!env.isApiMode) return
    let active = true
    accountApi
      .getOverview()
      .then((res) => {
        if (active) setLiveOverview(res)
      })
      .catch(() => {
        // Keep fallback values if unavailable
      })
    return () => {
      active = false
    }
  }, [])

  const totalOrdersCount = env.isApiMode && liveOverview ? liveOverview.totalOrders : orders.length
  const wishlistCount = env.isApiMode && liveOverview ? liveOverview.wishlistCount : localWishlistCount
  const inTransitCount =
    env.isApiMode && liveOverview
      ? liveOverview.inTransitOrders
      : orders.filter((o) => o.status === 'SHIPPED' || o.status === 'PROCESSING').length
  const firstName = (user?.fullName ?? 'Shopper').split(' ')[0]

  return (
    <div>
      {/* Greeting Row */}
      <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#151B26]">
            Welcome back, {firstName}!
          </h1>
          <p className="mt-0.5 text-xs text-[#6B7280] sm:text-sm">
            Here&apos;s what&apos;s happening with your account.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 rounded-md border border-[#EAECF0] bg-white px-4 py-2.5 text-xs shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div className="flex items-center gap-2 pr-3 sm:border-r sm:border-[#E5E7EB]">
            <Calendar className="h-4 w-4 text-[#152C5B]" />
            <div>
              <p className="text-[10px] text-[#6B7280]">Member Since</p>
              <p className="font-bold text-[#1F242D]">{user?.memberSince ?? 'Nov 9, 2025'}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
            <div>
              <p className="text-[10px] text-[#6B7280]">Account Status</p>
              <p className="font-bold text-[#16A34A]">Active</p>
            </div>
          </div>
        </div>
      </div>

      {/* 4 KPI Stat Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-md border border-[#EAECF0] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-[#FFF4EC] text-[#FF6B1A]">
              <ShoppingBag className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[11px] font-medium text-[#6B7280]">Total Orders</p>
              <p className="text-xl font-extrabold text-[#151B26]">
                {totalOrdersCount}
              </p>
            </div>
          </div>
          <Link
            to="/account/orders"
            className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-[#1D4ED8] hover:text-[#FF6B1A]"
          >
            <span>View Orders</span>
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        <div className="rounded-md border border-[#EAECF0] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-[#FEF2F2] text-[#EF4444]">
              <Heart className="h-5 w-5 fill-[#EF4444]" />
            </span>
            <div>
              <p className="text-[11px] font-medium text-[#6B7280]">Wishlist Items</p>
              <p className="text-xl font-extrabold text-[#151B26]">{wishlistCount}</p>
            </div>
          </div>
          <Link
            to="/account/wishlist"
            className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-[#1D4ED8] hover:text-[#FF6B1A]"
          >
            <span>View Wishlist</span>
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        <div className="rounded-md border border-[#EAECF0] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-[#EEF2FF] text-[#4338CA]">
              <Truck className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[11px] font-medium text-[#6B7280]">In Transit</p>
              <p className="text-xl font-extrabold text-[#151B26]">{inTransitCount}</p>
            </div>
          </div>
          <Link
            to="/account/orders"
            className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-[#1D4ED8] hover:text-[#FF6B1A]"
          >
            <span>Track Shipments</span>
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        <div className="rounded-md border border-[#EAECF0] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-[#FFFBEB] text-[#F59E0B]">
              <Star className="h-5 w-5 fill-[#F59E0B]" />
            </span>
            <div>
              <p className="text-[11px] font-medium text-[#6B7280]">Loyalty Points</p>
              <p className="text-xl font-extrabold text-[#151B26]">120</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => toast.info('Loyalty points history is a UI preview.')}
            className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-[#1D4ED8] hover:text-[#FF6B1A]"
          >
            <span>View Points</span>
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Main 2-Column Content */}
      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-[1fr_290px]">
        {/* Recent Orders */}
        <section className="rounded-md border border-[#EAECF0] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-[#151B26]">
              <Package className="h-5 w-5 text-[#152C5B]" />
              <span>Recent Orders</span>
            </h2>
            <Link
              to="/account/orders"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#1D4ED8] hover:text-[#FF6B1A]"
            >
              <span>View All Orders</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-[#F3F4F6]">
            {orders.slice(0, 4).map((order) => (
              <div
                key={order.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0 sm:flex-nowrap"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-sm bg-[#F7F8FA]">
                    <ImageWithFallback
                      src={order.items[0].image}
                      alt={order.items[0].name}
                      className="h-full w-full object-contain p-1"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-[#1F242D] sm:text-[13px]">
                      Order #{order.orderNumber}
                    </p>
                    <p className="text-[11px] text-[#6B7280]">
                      {order.displayDate} ·{' '}
                      <span className="capitalize">{order.status.toLowerCase()}</span>
                    </p>
                  </div>
                </div>

                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold capitalize ${
                    statusBadgeStyles[order.status]
                  }`}
                >
                  {order.status.toLowerCase()}
                </span>

                <span className="text-sm font-extrabold text-[#151B26]">
                  {formatNaira(order.totalAmount)}
                </span>

                <Link
                  to={`/account/orders/${order.orderNumber}`}
                  className="inline-flex h-8 shrink-0 items-center gap-1 rounded-sm border border-[#D1D5DB] bg-white px-3 text-[11px] font-semibold text-[#1F242D] transition-colors hover:border-[#FF6B1A] hover:text-[#FF6B1A]"
                >
                  <span>View Details</span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* Right Column: Quick Actions */}
        <div className="space-y-4">
          <div className="rounded-md border border-[#EAECF0] bg-white p-4">
            <h3 className="mb-3 flex items-center gap-1.5 text-sm font-extrabold text-[#151B26]">
              <Zap className="h-4 w-4 fill-[#151B26]" />
              <span>Quick Actions</span>
            </h3>
            <div className="grid grid-cols-2 gap-2">
              <Link
                to="/track-order"
                className="flex items-center gap-1.5 rounded-sm border border-[#E5E7EB] px-2.5 py-2 text-[11px] font-semibold text-[#1F242D] hover:border-[#FF6B1A] hover:text-[#FF6B1A]"
              >
                <Truck className="h-3.5 w-3.5 shrink-0 text-[#152C5B]" />
                <span className="truncate">Track Order</span>
              </Link>
              <Link
                to="/account/addresses"
                className="flex items-center gap-1.5 rounded-sm border border-[#E5E7EB] px-2.5 py-2 text-[11px] font-semibold text-[#1F242D] hover:border-[#FF6B1A] hover:text-[#FF6B1A]"
              >
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#152C5B]" />
                <span className="truncate">Addresses</span>
              </Link>
              <Link
                to="/account/profile"
                className="flex items-center gap-1.5 rounded-sm border border-[#E5E7EB] px-2.5 py-2 text-[11px] font-semibold text-[#1F242D] hover:border-[#FF6B1A] hover:text-[#FF6B1A]"
              >
                <UserCog className="h-3.5 w-3.5 shrink-0 text-[#152C5B]" />
                <span className="truncate">Edit Profile</span>
              </Link>
              <Link
                to="/reset-password"
                className="flex items-center gap-1.5 rounded-sm border border-[#E5E7EB] px-2.5 py-2 text-[11px] font-semibold text-[#1F242D] hover:border-[#FF6B1A] hover:text-[#FF6B1A]"
              >
                <Lock className="h-3.5 w-3.5 shrink-0 text-[#152C5B]" />
                <span className="truncate">Password</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
