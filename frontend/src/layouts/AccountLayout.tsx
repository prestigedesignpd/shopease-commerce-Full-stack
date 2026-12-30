import {
  Bell,
  CheckCircle2,
  CreditCard,
  Headset,
  Heart,
  Home,
  LogOut,
  MapPin,
  Package,
  Star,
  User,
} from 'lucide-react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Container } from '../components/common/Container'
import { env } from '../config/env'
import { authApi } from '../services/api/auth.api'
import { useAuthStore } from '../stores/auth.store'

const navLinks = [
  { label: 'Account', to: '/account', icon: Home },
  { label: 'My Orders', to: '/account/orders', icon: Package },
  { label: 'My Wishlist', to: '/account/wishlist', icon: Heart },
  { label: 'My Addresses', to: '/account/addresses', icon: MapPin },
  { label: 'Payment Methods', to: '/account/payments', icon: CreditCard },
  { label: 'My Profile', to: '/account/profile', icon: User },
  { label: 'Notifications', to: '/account/notifications', icon: Bell },
  { label: 'My Reviews', to: '/account/reviews', icon: Star },
] as const

export function AccountLayout() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)

  const displayName = user?.fullName ?? 'Guest Shopper'
  const displayEmail = user?.email ?? 'Sign in to sync your account'

  const isNavActive = (label: string) => {
    if (label === 'Account') return pathname === '/account'
    if (label === 'My Orders')
      return pathname.startsWith('/account/orders') || pathname === '/track-order'
    if (label === 'My Wishlist')
      return pathname.startsWith('/account/wishlist') || pathname === '/wishlist'
    if (label === 'My Addresses') return pathname.startsWith('/account/addresses')
    if (label === 'Payment Methods') return pathname.startsWith('/account/payments')
    if (label === 'My Profile') return pathname.startsWith('/account/profile')
    if (label === 'Notifications') return pathname.startsWith('/account/notifications')
    if (label === 'My Reviews') return pathname.startsWith('/account/reviews')
    return false
  }

  const handleLogout = async () => {
    if (env.isApiMode) {
      await authApi.logout().catch(() => undefined)
    }
    logout()
    toast.success('Signed out')
    navigate('/login')
  }

  return (
    <div className="min-h-screen w-full bg-white">
      {/* Mobile-First Horizontal Account Navigation Bar */}
      <nav
        aria-label="Account sections"
        className="border-b border-[#EAECF0] bg-white lg:hidden"
      >
        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto px-3 py-2.5">
          {navLinks.map((item) => {
            const Icon = item.icon
            const active = isNavActive(item.label)
            return (
              <Link
                key={item.label}
                to={item.to}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-[#111827] text-white'
                    : 'bg-[#F8FAFC] text-[#374151] hover:bg-[#FFF4EC] hover:text-[#FF6B1A]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </div>
      </nav>

      <Container className="px-3 py-4 sm:px-6 sm:py-6 lg:px-8">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[232px_1fr]">
          {/* Desktop Left Account Sidebar */}
          <aside className="hidden space-y-4 lg:block">
            <div className="rounded-md border border-[#EAECF0] bg-white p-4">
              {/* Profile Header */}
              <div className="flex flex-col items-center border-b border-[#F3F4F6] pb-4 text-center">
                <span className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-full bg-[#F1F5F9] text-[#152C5B]">
                  {user?.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt={displayName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <User className="h-7 w-7" />
                  )}
                </span>
                <h2 className="mt-2.5 truncate text-sm font-semibold text-[#151B26]">
                  {displayName}
                </h2>
                <p className="max-w-full truncate text-[11px] text-[#6B7280]">
                  {displayEmail}
                </p>
                {user?.emailVerified && (
                  <span className="mt-2 inline-flex items-center gap-1 rounded-sm bg-[#ECFDF5] px-2 py-0.5 text-[10.5px] font-medium text-[#15803D]">
                    <CheckCircle2 className="h-3 w-3" />
                    Verified
                  </span>
                )}
              </div>

              {/* Nav Menu */}
              <nav aria-label="Account navigation" className="mt-3">
                <ul className="space-y-0.5">
                  {navLinks.map((item) => {
                    const Icon = item.icon
                    const active = isNavActive(item.label)
                    return (
                      <li key={item.label}>
                        <Link
                          to={item.to}
                          className={`flex items-center gap-2.5 rounded-sm px-3 py-2 text-[12.5px] font-medium transition-colors ${
                            active
                              ? 'border-l-[3px] border-[#FF6B1A] bg-[#FFF4EC] font-semibold text-[#FF6B1A]'
                              : 'text-[#1F242D] hover:bg-[#F5F6F8] hover:text-[#FF6B1A]'
                          }`}
                        >
                          <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span className="truncate">{item.label}</span>
                        </Link>
                      </li>
                    )
                  })}
                  <li className="border-t border-[#F3F4F6] pt-1">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 rounded-sm px-3 py-2 text-[12.5px] font-medium text-[#1F242D] transition-colors hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                    >
                      <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Logout</span>
                    </button>
                  </li>
                </ul>
              </nav>
            </div>

            {/* Need Help Card */}
            <div className="rounded-md border border-[#EAECF0] bg-[#F8FAFC] p-4">
              <div className="flex items-start gap-2.5">
                <Headset className="mt-0.5 h-5 w-5 shrink-0 text-[#152C5B]" />
                <div>
                  <p className="text-xs font-semibold text-[#151B26]">Need Help?</p>
                  <p className="mt-0.5 text-[11px] leading-snug text-[#6B7280]">
                    Our support team is ready to assist.
                  </p>
                </div>
              </div>
              <Link
                to="/contact"
                className="mt-3 inline-flex h-8 w-full items-center justify-center rounded-sm border border-[#D1D5DB] bg-white text-xs font-medium text-[#1F242D] transition-colors hover:border-[#FF6B1A] hover:text-[#FF6B1A]"
              >
                Contact Support
              </Link>
            </div>
          </aside>

          {/* Right Main Content */}
          <div className="min-w-0">
            <Outlet />
          </div>
        </div>
      </Container>
    </div>
  )
}
