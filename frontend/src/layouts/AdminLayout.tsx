import { useEffect, useRef, useState } from 'react'
import {
  BarChart3,
  Boxes,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  FileText,
  Home,
  Image,
  LayoutGrid,
  LogOut,
  Menu,
  Settings,
  Shield,
  ShoppingCart,
  Star,
  Tag,
  Ticket,
  Truck,
  Users,
  X,
} from 'lucide-react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { OfflineBanner } from '../components/admin/AdminStateViews'
import { BrandLogo } from '../components/common/BrandLogo'
import { CurrencyFlag } from '../components/common/CurrencyFlag'
import { env } from '../config/env'
import { authApi } from '../services/api/auth.api'
import { catalogApi } from '../services/api/catalog.api'
import { useAuthStore } from '../stores/auth.store'
import { SUPPORTED_CURRENCIES, useCurrencyStore } from '../stores/currency.store'

interface SidebarItem {
  label: string
  to: string
  icon: typeof Home
  badge?: string
}

const catalogueItems = [
  { label: 'All Products', to: '/admin/products' },
  { label: 'Add Product', to: '/admin/products/new' },
  { label: 'Categories', to: '/admin/categories' },
  { label: 'Brands', to: '/admin/brands' },
  { label: 'Attributes', to: '/admin/attributes' },
]

const inventoryItems: SidebarItem[] = [
  { label: 'Inventory', to: '/admin/inventory', icon: Boxes },
  { label: 'Warehouses', to: '/admin/warehouses', icon: Boxes },
]

const salesItems: SidebarItem[] = [
  { label: 'Orders', to: '/admin/orders', icon: ShoppingCart, badge: '12' },
  { label: 'Shipments', to: '/admin/shipments', icon: Truck },
  { label: 'Customers', to: '/admin/customers', icon: Users },
  { label: 'Reviews', to: '/admin/reviews', icon: Star },
]

const storeItems: SidebarItem[] = [
  { label: 'Promotions', to: '/admin/promotions', icon: Tag },
  { label: 'Coupons', to: '/admin/coupons', icon: Ticket },
  { label: 'Banners', to: '/admin/banners', icon: Image },
  { label: 'Settings', to: '/admin/settings', icon: Settings },
]

const reportItems: SidebarItem[] = [
  { label: 'Reports & Analytics', to: '/admin/reports', icon: BarChart3 },
  { label: 'Sales Reports', to: '/admin/reports/sales', icon: FileText },
]

const systemItems: SidebarItem[] = [
  { label: 'Admin Users', to: '/admin/users', icon: Shield },
]

function AdminSidebarContent({
  onNavigate,
  collapsed = false,
}: {
  onNavigate?: () => void
  collapsed?: boolean
}) {
  const { pathname } = useLocation()
  const [catalogueOpen, setCatalogueOpen] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem('shopease-admin-catalogue-open')
      return saved === null ? true : saved === 'true'
    } catch {
      return true
    }
  })

  const toggleCatalogueOpen = () => {
    setCatalogueOpen((prev) => {
      const next = !prev
      try {
        window.localStorage.setItem('shopease-admin-catalogue-open', String(next))
      } catch {
        // Ignore storage errors
      }
      return next
    })
  }
  const [pendingOrdersBadge, setPendingOrdersBadge] = useState<string | undefined>('12')

  useEffect(() => {
    if (!env.isApiMode) return
    let active = true
    catalogApi
      .getAdminSidebarCounts()
      .then((counts) => {
        if (!active) return
        setPendingOrdersBadge(counts.pendingOrders > 0 ? String(counts.pendingOrders) : undefined)
      })
      .catch(() => {
        if (active) setPendingOrdersBadge(undefined)
      })
    return () => {
      active = false
    }
  }, [pathname])

  const isDashboard = pathname === '/admin'
  const isAddProduct = pathname === '/admin/products/new'
  const isProducts = pathname === '/admin/products'
  const isCategories = pathname.startsWith('/admin/categories')
  const isBrands = pathname.startsWith('/admin/brands')
  const isAttributes = pathname.startsWith('/admin/attributes')
  const isInventory = pathname.startsWith('/admin/inventory')
  const isWarehouses = pathname.startsWith('/admin/warehouses')
  const isOrders = pathname.startsWith('/admin/orders')
  const isShipments = pathname.startsWith('/admin/shipments')
  const isCustomers = pathname.startsWith('/admin/customers')
  const isReviews = pathname.startsWith('/admin/reviews')
  const isPromotions = pathname.startsWith('/admin/promotions')
  const isCoupons = pathname.startsWith('/admin/coupons')
  const isBanners = pathname.startsWith('/admin/banners')
  const isSettings = pathname.startsWith('/admin/settings')
  const isReports = pathname === '/admin/reports'
  const isSalesReports = pathname.startsWith('/admin/reports/sales')
  const isUsers = pathname.startsWith('/admin/users')

  return (
    <div className="flex h-full flex-col bg-white">
      {/* Brand Header */}
      <div className={`flex h-16 shrink-0 items-center border-b border-[#EEF0F4] ${collapsed ? 'justify-center px-2' : 'gap-2.5 px-4'}`}>
        <Link to="/admin" onClick={onNavigate} title="ShopEase Admin" className="flex items-center">
          <BrandLogo
            variant="light"
            size="md"
            collapsed={collapsed}
            tagline="Shop Smarter. Live Better."
          />
        </Link>
      </div>

      {/* Scrollable Navigation */}
      <nav aria-label="Admin navigation" className={`no-scrollbar flex-1 space-y-4 overflow-y-auto py-3 text-[12.5px] ${collapsed ? 'px-2' : 'px-3'}`}>
        {/* Dashboard */}
        <Link
          to="/admin"
          onClick={onNavigate}
          title="Dashboard"
          className={`flex items-center rounded-none py-2.5 font-bold transition-colors ${
            collapsed ? 'justify-center px-2' : 'gap-2.5 px-3'
          } ${
            isDashboard
              ? 'bg-indigo-600 text-white'
              : 'text-[#1E293B] hover:bg-[#F1F5F9]'
          }`}
        >
          <Home className="h-4 w-4 shrink-0" />
          {!collapsed && <span>Dashboard</span>}
        </Link>

        {/* Catalogue Collapsible */}
        {collapsed ? (
          <Link
            to="/admin/products"
            onClick={onNavigate}
            title="Catalogue"
            className={`flex items-center justify-center rounded-none px-2 py-2 transition-colors ${
              isProducts || isAddProduct || isCategories || isBrands || isAttributes
                ? 'bg-indigo-600 text-white'
                : 'text-[#475569] hover:bg-[#F1F5F9] hover:text-slate-900'
            }`}
          >
            <LayoutGrid className="h-4 w-4 shrink-0" />
          </Link>
        ) : (
          <div>
            <button
              type="button"
              onClick={toggleCatalogueOpen}
              className="flex w-full items-center justify-between px-2 py-1 text-xs font-bold text-slate-900"
            >
              <span className="flex items-center gap-2">
                <LayoutGrid className="h-4 w-4 text-[#475569]" />
                <span>Catalogue</span>
              </span>
              <ChevronDown
                className={`h-3.5 w-3.5 text-[#64748B] transition-transform ${
                  catalogueOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
            {catalogueOpen && (
              <ul className="mt-1 space-y-0.5 pl-4">
                {catalogueItems.map((item) => {
                  const active =
                    (isProducts && item.label === 'All Products') ||
                    (isAddProduct && item.label === 'Add Product') ||
                    (isCategories && item.label === 'Categories') ||
                    (isBrands && item.label === 'Brands') ||
                    (isAttributes && item.label === 'Attributes')
                  return (
                    <li key={item.label}>
                      <Link
                        to={item.to}
                        onClick={onNavigate}
                        className={`block rounded-none px-3 py-1.5 font-medium transition-colors ${
                          active
                            ? 'bg-indigo-600 font-bold text-white'
                            : 'text-[#475569] hover:bg-[#F1F5F9] hover:text-slate-900'
                        }`}
                      >
                        {item.label}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        )}

        {/* Inventory & Fulfilment */}
        <div>
          {!collapsed && (
            <p className="mb-1 px-2 text-xs font-bold text-slate-900">
              Inventory &amp; Fulfilment
            </p>
          )}
          <ul className="space-y-0.5">
            {inventoryItems.map((item) => {
              const Icon = item.icon
              const active =
                (isInventory && item.label === 'Inventory') ||
                (isWarehouses && item.label === 'Warehouses')
              return (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    onClick={onNavigate}
                    title={item.label}
                    className={`flex items-center rounded-none py-1.5 transition-colors ${
                      collapsed ? 'justify-center px-2 py-2' : 'gap-2.5 px-3'
                    } ${
                      active
                        ? 'bg-indigo-600 font-bold text-white'
                        : 'text-[#475569] hover:bg-[#F1F5F9] hover:text-slate-900'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {!collapsed && <span>{item.label}</span>}
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>

        {/* Sales & Operations */}
        <div>
          {!collapsed && (
            <p className="mb-1 px-2 text-xs font-bold text-slate-900">
              Sales &amp; Operations
            </p>
          )}
          <ul className="space-y-0.5">
            {salesItems.map((item) => {
              const Icon = item.icon
              const badgeValue = item.label === 'Orders' ? pendingOrdersBadge : item.badge
              const active =
                (isOrders && item.label === 'Orders') ||
                (isShipments && item.label === 'Shipments') ||
                (isCustomers && item.label === 'Customers') ||
                (isReviews && item.label === 'Reviews')
              return (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    onClick={onNavigate}
                    title={item.label}
                    className={`relative flex items-center rounded-none py-1.5 transition-colors ${
                      collapsed ? 'justify-center px-2 py-2' : 'justify-between px-3'
                    } ${
                      active
                        ? 'bg-indigo-600 font-bold text-white'
                        : 'text-[#475569] hover:bg-[#F1F5F9] hover:text-slate-900'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 shrink-0" />
                      {!collapsed && <span>{item.label}</span>}
                    </span>
                    {badgeValue && !collapsed && (
                      <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-none bg-[#EF4444] px-1.5 text-[10px] font-bold text-white">
                        {badgeValue}
                      </span>
                    )}
                    {badgeValue && collapsed && (
                      <span className="absolute top-1 right-1 h-2 w-2 rounded-none bg-[#EF4444]" />
                    )}
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>

        {/* Store Management */}
        <div>
          {!collapsed && (
            <p className="mb-1 px-2 text-xs font-bold text-slate-900">
              Store Management
            </p>
          )}
          <ul className="space-y-0.5">
            {storeItems.map((item) => {
              const Icon = item.icon
              const active =
                (isPromotions && item.label === 'Promotions') ||
                (isCoupons && item.label === 'Coupons') ||
                (isBanners && item.label === 'Banners') ||
                (isSettings && item.label === 'Settings')
              return (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    onClick={onNavigate}
                    title={item.label}
                    className={`flex items-center rounded-none py-1.5 transition-colors ${
                      collapsed ? 'justify-center px-2 py-2' : 'gap-2.5 px-3'
                    } ${
                      active
                        ? 'bg-indigo-600 font-bold text-white'
                        : 'text-[#475569] hover:bg-[#F1F5F9] hover:text-slate-900'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {!collapsed && <span>{item.label}</span>}
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>

        {/* Reports */}
        <div>
          {!collapsed && (
            <p className="mb-1 px-2 text-xs font-bold text-slate-900">Reports</p>
          )}
          <ul className="space-y-0.5">
            {reportItems.map((item) => {
              const Icon = item.icon
              const active =
                (isReports && item.label === 'Reports & Analytics') ||
                (isSalesReports && item.label === 'Sales Reports')
              return (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    onClick={onNavigate}
                    title={item.label}
                    className={`flex items-center rounded-none py-1.5 transition-colors ${
                      collapsed ? 'justify-center px-2 py-2' : 'gap-2.5 px-3'
                    } ${
                      active
                        ? 'bg-indigo-600 font-bold text-white'
                        : 'text-[#475569] hover:bg-[#F1F5F9] hover:text-slate-900'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {!collapsed && <span>{item.label}</span>}
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>

        {/* System */}
        <div>
          {!collapsed && (
            <p className="mb-1 px-2 text-xs font-bold text-slate-900">System</p>
          )}
          <ul className="space-y-0.5">
            {systemItems.map((item) => {
              const Icon = item.icon
              const active = isUsers && item.label === 'Admin Users'
              return (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    onClick={onNavigate}
                    title={item.label}
                    className={`flex items-center rounded-none py-1.5 transition-colors ${
                      collapsed ? 'justify-center px-2 py-2' : 'gap-2.5 px-3'
                    } ${
                      active
                        ? 'bg-indigo-600 font-bold text-white'
                        : 'text-[#475569] hover:bg-[#F1F5F9] hover:text-slate-900'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {!collapsed && <span>{item.label}</span>}
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      </nav>
    </div>
  )
}

function getBreadcrumbs(pathname: string): Array<{ section?: string; label: string; to?: string }> {
  if (pathname === '/admin') return [{ label: 'Dashboard' }]
  if (pathname === '/admin/products/new') return [{ section: 'Catalogue', label: 'All Products', to: '/admin/products' }, { label: 'Add Product' }]
  if (/^\/admin\/products\/[^/]+\/edit/.test(pathname)) return [{ section: 'Catalogue', label: 'All Products', to: '/admin/products' }, { label: 'Edit Product' }]
  if (pathname.startsWith('/admin/products')) return [{ section: 'Catalogue', label: 'All Products' }]
  if (pathname.startsWith('/admin/categories')) return [{ section: 'Catalogue', label: 'Categories' }]
  if (pathname.startsWith('/admin/brands')) return [{ section: 'Catalogue', label: 'Brands' }]
  if (pathname.startsWith('/admin/attributes')) return [{ section: 'Catalogue', label: 'Attributes' }]
  if (pathname.startsWith('/admin/inventory')) return [{ section: 'Inventory', label: 'Inventory' }]
  if (pathname.startsWith('/admin/warehouses')) return [{ section: 'Inventory', label: 'Warehouses' }]
  if (pathname.startsWith('/admin/orders')) return [{ section: 'Sales', label: 'Orders' }]
  if (pathname.startsWith('/admin/shipments')) return [{ section: 'Sales', label: 'Shipments' }]
  if (pathname.startsWith('/admin/customers')) return [{ section: 'Sales', label: 'Customers' }]
  if (pathname.startsWith('/admin/reviews')) return [{ section: 'Sales', label: 'Reviews' }]
  if (pathname.startsWith('/admin/promotions')) return [{ section: 'Store', label: 'Promotions' }]
  if (pathname.startsWith('/admin/coupons')) return [{ section: 'Store', label: 'Coupons' }]
  if (pathname.startsWith('/admin/banners')) return [{ section: 'Store', label: 'Banners' }]
  if (pathname.startsWith('/admin/settings')) return [{ section: 'Store', label: 'Settings' }]
  if (pathname.startsWith('/admin/reports/sales')) return [{ section: 'Reports', label: 'Reports & Analytics', to: '/admin/reports' }, { label: 'Sales Reports' }]
  if (pathname.startsWith('/admin/reports')) return [{ section: 'Reports', label: 'Reports & Analytics' }]
  if (pathname.startsWith('/admin/users')) return [{ section: 'System', label: 'Admin Users' }]
  return [{ label: 'Dashboard' }]
}

export function AdminLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('shopease-admin-sidebar-collapsed') === 'true'
    } catch {
      return false
    }
  })

  useEffect(() => {
    try {
      window.localStorage.setItem('shopease-admin-sidebar-collapsed', String(sidebarCollapsed))
    } catch {
      // Ignore storage errors
    }
  }, [sidebarCollapsed])
  const [currencyMenuOpen, setCurrencyMenuOpen] = useState(false)
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const currencyRef = useRef<HTMLDivElement>(null)
  const profileRef = useRef<HTMLDivElement>(null)
  const currencyCode = useCurrencyStore((s) => s.currencyCode)
  const setCurrencyCode = useCurrencyStore((s) => s.setCurrencyCode)
  const activeCurrency =
    SUPPORTED_CURRENCIES.find((c) => c.code === currencyCode) ?? SUPPORTED_CURRENCIES[0]
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const breadcrumbs = getBreadcrumbs(pathname)

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (currencyRef.current && !currencyRef.current.contains(e.target as Node)) {
        setCurrencyMenuOpen(false)
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false)
      }
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setCurrencyMenuOpen(false)
        setProfileMenuOpen(false)
        setMobileOpen(false)
      }
    }
    document.addEventListener('mousedown', onDocClick)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onDocClick)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  return (
    <div data-currency={currencyCode} className="flex min-h-screen bg-[#F4F6FA] text-slate-900">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden shrink-0 border-r border-[#E5E7EB] bg-white transition-[width] duration-200 lg:block ${
          sidebarCollapsed ? 'w-[68px]' : 'w-[232px]'
        }`}
      >
        <div className="sticky top-0 h-screen">
          <AdminSidebarContent collapsed={sidebarCollapsed} />
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Admin menu"
        >
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 bg-black/45"
            aria-label="Close admin menu"
          />
          <div className="relative h-full w-[250px] shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close menu"
              className="absolute top-3 right-3 z-10 inline-flex h-8 w-8 items-center justify-center rounded-none bg-[#F1F5F9] text-slate-900"
            >
              <X className="h-4 w-4" />
            </button>
            <AdminSidebarContent onNavigate={() => setMobileOpen(false)} />
          </div>
        </div>
      )}

      {/* Right Main Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <OfflineBanner />
        {/* Top Header Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#E5E7EB] bg-white px-4 sm:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            {/* Three-strip sidebar toggle (expands/retracts on desktop, opens drawer on mobile) */}
            <button
              type="button"
              onClick={() => {
                if (window.innerWidth >= 1024) {
                  setSidebarCollapsed((prev) => !prev)
                } else {
                  setMobileOpen(true)
                }
              }}
              aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-none border border-[#E5E7EB] text-[#334155] transition-colors hover:bg-[#F8FAFC] hover:text-slate-900"
            >
              <Menu className="h-4 w-4" />
            </button>

            {/* Breadcrumbs */}
            <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-1.5 text-xs md:flex">
              <Link to="/admin" className="font-semibold text-slate-500 hover:text-indigo-600">
                Admin
              </Link>
              {breadcrumbs.map((crumb, idx) => (
                <span key={`${crumb.label}-${idx}`} className="flex min-w-0 items-center gap-1.5">
                  {crumb.section && (
                    <>
                      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span className="font-medium text-slate-500">{crumb.section}</span>
                    </>
                  )}
                  <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  {crumb.to ? (
                    <Link to={crumb.to} className="truncate font-semibold text-slate-600 hover:text-indigo-600">
                      {crumb.label}
                    </Link>
                  ) : (
                    <span className="truncate font-bold text-slate-900">{crumb.label}</span>
                  )}
                </span>
              ))}
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-3 sm:gap-4">
            {/* Flag-enabled Currency Switcher */}
            <div ref={currencyRef} className="relative">
              <button
                type="button"
                onClick={() => setCurrencyMenuOpen((o) => !o)}
                aria-haspopup="listbox"
                aria-expanded={currencyMenuOpen}
                aria-label="Switch currency"
                className="inline-flex h-9 items-center gap-2 rounded-none border border-slate-300 bg-white px-2.5 text-xs font-bold text-slate-800 hover:border-indigo-600 focus:outline-none"
              >
                <CurrencyFlag
                  countryCode={activeCurrency.countryCode}
                  label={`${activeCurrency.name} flag`}
                />
                <span>{activeCurrency.code}</span>
                <span className="text-slate-500">({activeCurrency.symbol})</span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
              </button>

              {currencyMenuOpen && (
                <div
                  role="listbox"
                  aria-label="Select currency"
                  className="absolute right-0 z-50 mt-1 max-h-80 w-64 overflow-y-auto border border-slate-300 bg-white py-1 shadow-lg"
                >
                  {SUPPORTED_CURRENCIES.map((curr) => {
                    const selected = curr.code === currencyCode
                    return (
                      <button
                        key={curr.code}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        onClick={() => {
                          setCurrencyCode(curr.code)
                          setCurrencyMenuOpen(false)
                        }}
                        className={`flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs transition-colors ${
                          selected
                            ? 'bg-indigo-50 font-bold text-indigo-700'
                            : 'text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <CurrencyFlag countryCode={curr.countryCode} label={`${curr.name} flag`} />
                          <span className="truncate">
                            <strong className="font-mono">{curr.code}</strong>{' '}
                            <span className="text-[11px] font-normal text-slate-500">
                              {curr.name}
                            </span>
                          </span>
                        </span>
                        <span className="shrink-0 font-bold text-slate-600">{curr.symbol}</span>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Super Admin Profile Dropdown */}
            <div ref={profileRef} className="relative">
              <button
                type="button"
                onClick={() => setProfileMenuOpen((o) => !o)}
                aria-haspopup="menu"
                aria-expanded={profileMenuOpen}
                className="flex items-center gap-2.5 rounded-none border border-transparent py-1 pr-2 pl-1 hover:border-slate-200 hover:bg-slate-50"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-none bg-slate-800 text-xs font-bold text-white">
                  SA
                </span>
                <span className="hidden text-left leading-tight sm:block">
                  <span className="block text-xs font-bold text-slate-900">
                    Super Admin
                  </span>
                  <span className="block text-[10px] text-slate-500">
                    Administrator
                  </span>
                </span>
                <ChevronDown className="hidden h-3.5 w-3.5 text-slate-500 sm:block" />
              </button>

              {profileMenuOpen && (
                <div
                  role="menu"
                  aria-label="Admin account menu"
                  className="absolute right-0 z-50 mt-1 w-52 border border-slate-300 bg-white py-1 shadow-lg"
                >
                  <div className="border-b border-slate-200 px-3 py-2">
                    <p className="text-xs font-bold text-slate-900">
                      {useAuthStore.getState().adminUser?.fullName ?? 'Super Admin'}
                    </p>
                    <p className="text-[10.5px] text-slate-500">
                      {useAuthStore.getState().adminUser?.email ?? 'admin@shopease.ng'}
                    </p>
                  </div>
                  <Link
                    to="/admin/users"
                    role="menuitem"
                    onClick={() => setProfileMenuOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
                  >
                    <Shield className="h-3.5 w-3.5 text-slate-500" />
                    <span>Admin Users</span>
                  </Link>
                  <Link
                    to="/admin/settings"
                    role="menuitem"
                    onClick={() => setProfileMenuOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
                  >
                    <Settings className="h-3.5 w-3.5 text-slate-500" />
                    <span>Settings</span>
                  </Link>
                  <Link
                    to="/"
                    role="menuitem"
                    onClick={() => setProfileMenuOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
                  >
                    <ExternalLink className="h-3.5 w-3.5 text-slate-500" />
                    <span>View Storefront</span>
                  </Link>
                  <div className="my-1 border-t border-slate-200" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={async () => {
                      setProfileMenuOpen(false)
                      if (env.isApiMode) {
                        await authApi.adminLogout().catch(() => undefined)
                      }
                      useAuthStore.getState().adminLogout()
                      navigate('/admin/login', { replace: true })
                    }}
                    className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-bold text-rose-600 hover:bg-rose-50"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Body (keyed by currencyCode for instant zero-refresh updates) */}
        <main key={`admin-${currencyCode}`} className="flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
