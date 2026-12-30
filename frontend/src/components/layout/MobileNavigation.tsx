import { useEffect, useState, type ComponentType } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  Cpu,
  Dumbbell,
  Flame,
  Headphones,
  HeartPulse,
  Home,
  Laptop,
  LayoutGrid,
  Package,
  Shirt,
  Smartphone,
  Sparkles,
  Trophy,
  User,
  Wrench,
  X,
} from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { brandAssets } from '../../assets'
import { MEGA_MENU_CATEGORIES } from '../../data/constants/mega-menu'
import { categoryService } from '../../services/category.service'
import { SUPPORTED_CURRENCIES, useCurrencyStore } from '../../stores/currency.store'
import { BrandLogo } from '../common/BrandLogo'
import { CurrencyFlag } from '../common/CurrencyFlag'

interface MobileNavigationProps {
  isOpen: boolean
  onClose: () => void
}

const primaryLinks: Array<{
  label: string
  to: string
  icon: ComponentType<{ className?: string }>
  matchPath: string
  matchSearch?: string
}> = [
  { label: 'Home', to: '/', icon: Home, matchPath: '/' },
  { label: 'Flash Deals', to: '/deals', icon: Flame, matchPath: '/deals' },
  {
    label: 'Best Sellers',
    to: '/products?filter=best-sellers',
    icon: Trophy,
    matchPath: '/products',
    matchSearch: 'filter=best-sellers',
  },
  {
    label: 'New Arrivals',
    to: '/products?filter=new',
    icon: Sparkles,
    matchPath: '/products',
    matchSearch: 'filter=new',
  },
  { label: 'All Products', to: '/products', icon: LayoutGrid, matchPath: '/products' },
  { label: 'Track Order', to: '/track-order', icon: Package, matchPath: '/track-order' },
]

const categoryIconMap: Record<string, ComponentType<{ className?: string }>> = {
  'phones-accessories': Smartphone,
  electronics: Cpu,
  'fashion-clothing': Shirt,
  'home-living': Home,
  'beauty-personal-care': Sparkles,
  'sports-outdoors': Dumbbell,
  'toys-games': Laptop,
  'health-wellness': HeartPulse,
  'tools-hardware': Wrench,
}

export function MobileNavigation({ isOpen, onClose }: MobileNavigationProps) {
  const categories = categoryService.getAll()
  const location = useLocation()
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null)
  const [isCurrencyOpen, setIsCurrencyOpen] = useState(false)

  const currencyCode = useCurrencyStore((s) => s.currencyCode)
  const setCurrencyCode = useCurrencyStore((s) => s.setCurrencyCode)
  const activeCurrency =
    SUPPORTED_CURRENCIES.find((c) => c.code === currencyCode) ?? SUPPORTED_CURRENCIES[0]

  useEffect(() => {
    if (!isOpen) {
      setSelectedSlug(null)
      setIsCurrencyOpen(false)
      return
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  const activeCategory = selectedSlug
    ? categories.find((cat) => cat.slug === selectedSlug) ?? null
    : null
  const activeMegaMenu = selectedSlug
    ? MEGA_MENU_CATEGORIES.find((cat) => cat.slug === selectedSlug) ?? null
    : null

  const isPrimaryLinkActive = (link: (typeof primaryLinks)[number]) => {
    if (link.matchSearch) {
      return location.pathname === link.matchPath && location.search.includes(link.matchSearch)
    }
    if (link.matchPath === '/products') {
      return (
        location.pathname === '/products' &&
        !location.search.includes('filter=best-sellers') &&
        !location.search.includes('filter=new')
      )
    }
    return location.pathname === link.matchPath
  }

  return (
    <div
      className="fixed inset-0 z-50 lg:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Navigation menu"
    >
      {/* Backdrop */}
      <button
        type="button"
        onClick={onClose}
        className="absolute inset-0 bg-black/45 backdrop-blur-[2px] transition-opacity"
        aria-label="Close navigation menu"
      />

      {/* Drawer Panel */}
      <aside className="relative flex h-full w-[86%] max-w-[336px] flex-col overflow-hidden rounded-r-3xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between px-5 pt-4 pb-3">
          <Link to="/" onClick={onClose} aria-label="ShopEase Home">
            <BrandLogo variant="light" size="md" />
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#F3F4F6] text-[#374151] transition-colors hover:bg-[#E5E7EB] hover:text-[#151B26]"
            aria-label="Close menu"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-4 pb-4">
          {activeCategory ? (
            /* Subcategory Drill-Down View */
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setSelectedSlug(null)}
                className="mb-3 inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-semibold text-[#4B5563] transition-colors hover:bg-[#F3F4F6] hover:text-[#151B26]"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to menu
              </button>

              <div className="mb-4 flex items-center justify-between rounded-2xl bg-[#FFF4EC] px-4 py-3">
                <div>
                  <p className="text-sm font-bold text-[#151B26]">{activeCategory.name}</p>
                  <p className="text-[11px] text-[#6B7280]">
                    {activeCategory.productCount} products available
                  </p>
                </div>
                <Link
                  to={`/categories/${activeCategory.slug}`}
                  onClick={onClose}
                  className="inline-flex items-center gap-1 rounded-full bg-[#FF6B1A] px-3 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-[#E85A0D]"
                >
                  View all
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>

              {activeMegaMenu ? (
                <div className="space-y-4">
                  {activeMegaMenu.groups.map((group) => (
                    <div key={group.heading}>
                      <p className="mb-1.5 px-2 text-[11px] font-bold tracking-wider text-[#9CA3AF] uppercase">
                        {group.heading}
                      </p>
                      <ul className="space-y-0.5">
                        {group.links.map((item) => (
                          <li key={item.label}>
                            <Link
                              to={item.to}
                              onClick={onClose}
                              className="flex items-center justify-between rounded-xl px-3 py-2 text-[13px] font-medium text-[#374151] transition-colors hover:bg-[#FFF4EC] hover:text-[#FF6B1A]"
                            >
                              <span>{item.label}</span>
                              <ChevronRight className="h-3.5 w-3.5 text-[#CBD5E1]" />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              ) : (
                <Link
                  to={`/categories/${activeCategory.slug}`}
                  onClick={onClose}
                  className="flex items-center justify-between rounded-xl border border-[#F1F5F9] px-3.5 py-3 text-sm font-medium text-[#151B26] hover:bg-[#FFF4EC] hover:text-[#FF6B1A]"
                >
                  <span>Browse all {activeCategory.name}</span>
                  <ChevronRight className="h-4 w-4 text-[#9CA3AF]" />
                </Link>
              )}
            </div>
          ) : (
            /* Main Drawer View */
            <>
              {/* Promo Card with ShopEase Logo */}
              <Link
                to="/deals"
                onClick={onClose}
                className="group relative mb-5 flex items-center justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-[#FFF5ED] via-[#FFEADA] to-[#FFD8BB] px-4 py-4 transition-shadow hover:shadow-md"
              >
                {/* Decorative Soft Curves */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-5 -bottom-6 h-28 w-28 rounded-full bg-[#FF6B1A]/15"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-6 right-12 h-20 w-20 rounded-full bg-white/40"
                />

                <div className="relative z-10 min-w-0 pr-2">
                  <p className="text-[15px] leading-tight font-bold text-[#151B26]">
                    Big Savings,
                    <br />
                    Bigger Smiles!
                  </p>
                  <div className="mt-2 flex items-center gap-2.5">
                    <span className="text-xs font-semibold text-[#FF6B1A]">
                      Up to 70% OFF
                    </span>
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#151B26] shadow-sm transition-transform group-hover:translate-x-0.5">
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>

                <div className="relative z-10 flex h-[74px] w-[74px] shrink-0 items-center justify-center">
                  <img
                    src={brandAssets.logoIcon}
                    alt="ShopEase"
                    className="h-full w-full object-contain drop-shadow-[0_6px_12px_rgba(255,107,26,0.22)] transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
              </Link>

              {/* Shop Links */}
              <div className="mb-5">
                <p className="mb-2 px-2 text-[11px] font-bold tracking-wider text-[#9CA3AF] uppercase">
                  Shop
                </p>
                <ul className="space-y-1">
                  {primaryLinks.map((link) => {
                    const Icon = link.icon
                    const active = isPrimaryLinkActive(link)
                    return (
                      <li key={link.label}>
                        <Link
                          to={link.to}
                          onClick={onClose}
                          className={`flex items-center gap-3 rounded-xl px-2.5 py-2 text-[14px] font-medium transition-colors ${
                            active
                              ? 'bg-[#FFF4EC] font-semibold text-[#151B26]'
                              : 'text-[#1F242D] hover:bg-[#F8FAFC]'
                          }`}
                        >
                          <span
                            className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                              active
                                ? 'bg-[#FFE4D1] text-[#FF6B1A]'
                                : 'text-[#374151]'
                            }`}
                          >
                            <Icon className="h-4.5 w-4.5" />
                          </span>
                          <span>{link.label}</span>
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </div>

              <div className="my-3 border-t border-[#F1F5F9]" />

              {/* Categories List */}
              <div className="mb-5">
                <p className="mb-2 px-2 text-[11px] font-bold tracking-wider text-[#9CA3AF] uppercase">
                  Categories
                </p>
                <ul className="space-y-0.5">
                  {categories.map((cat) => {
                    const Icon = categoryIconMap[cat.slug] ?? LayoutGrid
                    return (
                      <li key={cat.id}>
                        <button
                          type="button"
                          onClick={() => setSelectedSlug(cat.slug)}
                          className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left text-[13.5px] font-medium text-[#1F242D] transition-colors hover:bg-[#F8FAFC]"
                        >
                          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F4F5F7] text-[#374151]">
                            <Icon className="h-4 w-4" />
                          </span>
                          <span className="flex-1 truncate">{cat.name}</span>
                          <ChevronRight className="h-4 w-4 shrink-0 text-[#9CA3AF]" />
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </div>

              {/* Need Help Card */}
              <Link
                to="/help"
                onClick={onClose}
                className="flex items-center gap-3 rounded-2xl bg-[#FFF4EC] px-3.5 py-3 transition-colors hover:bg-[#FFEBD9]"
              >
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/80 text-[#FF6B1A] shadow-xs">
                  <Headphones className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[13.5px] font-bold text-[#151B26]">
                    Need Help?
                  </span>
                  <span className="block truncate text-[11px] text-[#6B7280]">
                    Our support team is here for you!
                  </span>
                </span>
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white text-[#374151] shadow-xs">
                  <ChevronRight className="h-4 w-4" />
                </span>
              </Link>
            </>
          )}
        </div>

        {/* Footer Utility Bar */}
        <div className="relative shrink-0 border-t border-[#F1F5F9] bg-white px-4 py-3">
          {isCurrencyOpen && (
            <div
              role="listbox"
              aria-label="Select currency"
              className="absolute right-4 bottom-full left-4 z-20 mb-2 max-h-60 overflow-y-auto rounded-2xl border border-[#E5E7EB] bg-white py-1.5 shadow-xl"
            >
              <p className="border-b border-[#F1F5F9] px-3 py-1.5 text-[10.5px] font-bold tracking-wide text-[#6B7280] uppercase">
                Currency ({SUPPORTED_CURRENCIES.length})
              </p>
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
                      setIsCurrencyOpen(false)
                    }}
                    className={`flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs transition-colors ${
                      selected
                        ? 'bg-[#FFF4EC] font-bold text-[#FF6B1A]'
                        : 'text-[#1F242D] hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <CurrencyFlag
                        countryCode={curr.countryCode}
                        label={`${curr.name} flag`}
                      />
                      <span className="truncate">
                        <strong className="font-mono">{curr.code}</strong>{' '}
                        <span className="text-[11px] font-normal text-[#6B7280]">
                          {curr.name}
                        </span>
                      </span>
                    </span>
                    <span className="shrink-0 font-bold text-[#4B5563]">
                      {curr.symbol}
                    </span>
                  </button>
                )
              })}
            </div>
          )}

          <div className="flex items-center justify-between divide-x divide-[#E5E7EB]">
            <Link
              to="/account"
              onClick={onClose}
              className="flex flex-1 items-center justify-center gap-2 py-1 text-[13px] font-medium text-[#374151] transition-colors hover:text-[#FF6B1A]"
            >
              <User className="h-4 w-4 text-[#6B7280]" />
              <span>My Account</span>
            </Link>

            <button
              type="button"
              onClick={() => setIsCurrencyOpen((open) => !open)}
              aria-haspopup="listbox"
              aria-expanded={isCurrencyOpen}
              className="flex flex-1 items-center justify-center gap-2 py-1 text-[13px] font-medium text-[#374151] transition-colors hover:text-[#FF6B1A]"
            >
              <CurrencyFlag
                countryCode={activeCurrency.countryCode}
                label={`${activeCurrency.name} flag`}
                className="h-3.5 w-5"
              />
              <span>
                {activeCurrency.code} ({activeCurrency.symbol})
              </span>
            </button>
          </div>
        </div>
      </aside>
    </div>
  )
}
