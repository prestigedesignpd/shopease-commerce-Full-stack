import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import {
  Bell,
  ChevronDown,
  FileText,
  Heart,
  HelpCircle,
  MapPin,
  Menu,
  MessageSquare,
  Package,
  RotateCcw,
  Search,
  ShoppingBasket,
  Star,
  Truck,
  User,
  X,
} from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { env } from '../../config/env'
import { authApi } from '../../services/api/auth.api'
import { productService } from '../../services/product.service'
import { useAuthStore } from '../../stores/auth.store'
import { useCartStore } from '../../stores/cart.store'
import { SUPPORTED_CURRENCIES, useCurrencyStore } from '../../stores/currency.store'
import { formatNaira } from '../../utils/currency'
import { BrandLogo } from '../common/BrandLogo'
import { Container } from '../common/Container'
import { CurrencyFlag } from '../common/CurrencyFlag'

interface StoreHeaderProps {
  onOpenMobileMenu: () => void
}

export function StoreHeader({ onOpenMobileMenu }: StoreHeaderProps) {
  const [searchParams] = useSearchParams()
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') ?? '')
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [isAccountOpen, setIsAccountOpen] = useState(false)
  const [isCurrencyOpen, setIsCurrencyOpen] = useState(false)
  const [isHelpOpen, setIsHelpOpen] = useState(false)
  const searchContainerRef = useRef<HTMLDivElement>(null)
  const accountMenuRef = useRef<HTMLDivElement>(null)
  const currencyMenuRef = useRef<HTMLDivElement>(null)
  const helpMenuRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()
  const authUser = useAuthStore((s) => s.user)
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const logout = useAuthStore((s) => s.logout)

  const currencyCode = useCurrencyStore((s) => s.currencyCode)
  const setCurrencyCode = useCurrencyStore((s) => s.setCurrencyCode)
  const activeCurrency =
    SUPPORTED_CURRENCIES.find((c) => c.code === currencyCode) ?? SUPPORTED_CURRENCIES[0]

  const cartCount = useCartStore((state) =>
    state.items.reduce((sum, item) => sum + item.quantity, 0)
  )
  const openCartDrawer = useCartStore((state) => state.openDrawer)

  // Keep search input synced when URL query changes
  useEffect(() => {
    setSearchQuery(searchParams.get('q') ?? '')
  }, [searchParams])

  // Close dropdowns when clicking outside or pressing Escape
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(target)
      ) {
        setIsSearchOpen(false)
      }
      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(target)
      ) {
        setIsAccountOpen(false)
      }
      if (
        currencyMenuRef.current &&
        !currencyMenuRef.current.contains(target)
      ) {
        setIsCurrencyOpen(false)
      }
      if (
        helpMenuRef.current &&
        !helpMenuRef.current.contains(target)
      ) {
        setIsHelpOpen(false)
      }
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsSearchOpen(false)
        setIsAccountOpen(false)
        setIsCurrencyOpen(false)
        setIsHelpOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  const trimmedQuery = searchQuery.trim()
  const searchMatches = useMemo(() => {
    if (trimmedQuery.length < 2) return []
    return productService.query({ search: trimmedQuery }).slice(0, 6)
  }, [trimmedQuery])

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsSearchOpen(false)
    navigate(
      trimmedQuery ? `/products?q=${encodeURIComponent(trimmedQuery)}` : '/products'
    )
  }

  const renderSuggestions = () => {
    if (!isSearchOpen || trimmedQuery.length < 2) return null

    return (
      <div className="absolute top-full right-0 left-0 z-50 mt-1.5 overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-xl">
        {searchMatches.length === 0 ? (
          <div className="px-4 py-5 text-center text-xs text-[#6B7280]">
            No products found for <span className="font-semibold text-[#1F242D]">"{trimmedQuery}"</span>
          </div>
        ) : (
          <>
            <ul className="divide-y divide-[#F1F5F9]">
              {searchMatches.map((product) => (
                <li key={product.id}>
                  <Link
                    to={`/products/${product.slug}`}
                    onClick={() => setIsSearchOpen(false)}
                    className="flex items-center gap-3 px-3.5 py-2.5 transition-colors hover:bg-[#F8FAFC]"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-10 w-10 shrink-0 rounded-lg border border-[#F1F5F9] bg-[#F9FAFB] object-contain p-0.5"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-[#1F242D]">
                        {product.name}
                      </p>
                      <p className="truncate text-[11px] text-[#6B7280]">
                        {product.category}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs font-bold text-[#FF6B1A]">
                      {formatNaira(product.price)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => {
                setIsSearchOpen(false)
                navigate(`/products?q=${encodeURIComponent(trimmedQuery)}`)
              }}
              className="block w-full border-t border-[#E5E7EB] bg-[#F9FAFB] px-4 py-2.5 text-center text-xs font-bold text-[#FF6B1A] transition-colors hover:bg-[#FFF4EC]"
            >
              View all results for "{trimmedQuery}"
            </button>
          </>
        )}
      </div>
    )
  }

  return (
    <header className="bg-white">
      <Container className="py-2.5 sm:py-3">
        <div ref={searchContainerRef}>
          <div className="flex items-center justify-between gap-3 sm:gap-4">
            {/* Left: Mobile menu toggle (no background) + Logo */}
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={onOpenMobileMenu}
                className="inline-flex h-9 w-9 items-center justify-center text-[#1F242D] transition-colors hover:text-[#FF6B1A] lg:hidden"
                aria-label="Open categories and navigation menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <Link to="/" className="flex items-center" aria-label="ShopEase Home">
                <BrandLogo variant="light" size="md" />
              </Link>
            </div>

            {/* Center: Desktop Search Bar (compact width & height) */}
            <div className="relative hidden max-w-[420px] flex-1 md:block">
              <form
                onSubmit={handleSearch}
                role="search"
                className="flex items-center overflow-hidden rounded-lg border border-[#E5E7EB] bg-transparent transition-colors focus-within:border-[#FF6B1A]"
              >
                <label htmlFor="desktop-product-search" className="sr-only">
                  Search for products
                </label>
                <input
                  id="desktop-product-search"
                  type="search"
                  value={searchQuery}
                  onFocus={() => setIsSearchOpen(true)}
                  onChange={(e) => {
                    setSearchQuery(e.target.value)
                    setIsSearchOpen(true)
                  }}
                  placeholder="Search for products..."
                  className="h-9 w-full bg-transparent px-3 text-[13px] text-[#1F242D] placeholder:text-[#9CA3AF] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('')
                      setIsSearchOpen(false)
                    }}
                    aria-label="Clear search"
                    className="mr-1 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[#9CA3AF] hover:bg-[#E5E7EB] hover:text-[#1F242D]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  type="submit"
                  className="inline-flex h-9 w-11 shrink-0 items-center justify-center bg-[#FF6B1A] text-white transition-colors hover:bg-[#E85A0D]"
                  aria-label="Search products"
                >
                  <Search className="h-4 w-4" />
                </button>
              </form>
              {renderSuggestions()}
            </div>

            {/* Right: Currency Switcher, Account (Sign In / Sign Up) & Basket */}
            <div className="flex shrink-0 items-center gap-3 sm:gap-4">
              {/* Currency Dropdown with Flags */}
              <div ref={currencyMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setIsCurrencyOpen((open) => !open)}
                  aria-haspopup="listbox"
                  aria-expanded={isCurrencyOpen}
                  aria-label="Switch currency"
                  className="inline-flex h-8 items-center gap-1.5 bg-transparent px-1 text-xs font-semibold text-[#1F242D] transition-colors hover:text-[#FF6B1A]"
                >
                  <CurrencyFlag
                    countryCode={activeCurrency.countryCode}
                    label={`${activeCurrency.name} flag`}
                    className="h-3.5 w-5"
                  />
                  <span className="hidden sm:inline">{activeCurrency.code}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 text-[#6B7280] transition-transform ${
                      isCurrencyOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isCurrencyOpen && (
                  <div
                    role="listbox"
                    aria-label="Select currency"
                    className="absolute top-full right-0 z-50 mt-1.5 max-h-56 w-48 overflow-y-auto rounded-none border border-[#D1D5DB] bg-white py-1 shadow-lg [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden sm:w-56"
                  >
                    <p className="border-b border-[#E5E7EB] px-2.5 py-1 text-[10px] font-bold tracking-wide text-[#6B7280] uppercase">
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
                          className={`flex w-full items-center justify-between gap-2 px-2.5 py-1.5 text-left text-[11px] transition-colors ${
                            selected
                              ? 'bg-[#FFF4EC] font-bold text-[#FF6B1A]'
                              : 'text-[#1F242D] hover:bg-[#F8FAFC]'
                          }`}
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            <CurrencyFlag
                              countryCode={curr.countryCode}
                              label={`${curr.name} flag`}
                              className="h-3 w-4 shrink-0"
                            />
                            <span className="truncate">
                              <strong className="font-mono">{curr.code}</strong>{' '}
                              <span className="hidden text-[10px] font-normal text-[#6B7280] sm:inline">
                                {curr.name}
                              </span>
                            </span>
                          </span>
                          <span className="shrink-0 font-semibold text-[#4B5563]">
                            {curr.symbol}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>

              {/* Help Dropdown */}
              <div ref={helpMenuRef} className="relative hidden sm:block">
                <button
                  type="button"
                  onClick={() => setIsHelpOpen((open) => !open)}
                  aria-expanded={isHelpOpen}
                  aria-haspopup="menu"
                  aria-label="Help menu"
                  className="flex items-center gap-1 bg-transparent text-[#1F242D] transition-colors hover:text-[#FF6B1A]"
                >
                  <HelpCircle className="h-5 w-5 shrink-0" />
                  <span className="hidden text-xs font-semibold lg:inline">Help</span>
                  <ChevronDown
                    className={`hidden h-3.5 w-3.5 text-[#6B7280] transition-transform lg:inline ${
                      isHelpOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isHelpOpen && (
                  <div
                    role="menu"
                    aria-label="Help options"
                    className="absolute top-full right-0 z-50 mt-2.5 w-56 overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-xl"
                  >
                    <ul className="py-1.5 text-xs font-medium text-[#1F242D]">
                      {[
                        { label: 'Help Centre', to: '/help', icon: HelpCircle },
                        { label: 'Track My Order', to: '/track-order', icon: Truck },
                        { label: 'Contact Us', to: '/contact', icon: MessageSquare },
                        { label: 'FAQs', to: '/faqs', icon: HelpCircle },
                        { label: 'Return Policy', to: '/returns', icon: RotateCcw },
                        { label: 'Shipping & Delivery', to: '/shipping', icon: Package },
                        { label: 'Terms & Conditions', to: '/terms', icon: FileText },
                      ].map(({ label, to, icon: Icon }) => (
                        <li key={label}>
                          <Link
                            role="menuitem"
                            to={to}
                            onClick={() => setIsHelpOpen(false)}
                            className="flex items-center gap-2.5 px-4 py-2 transition-colors hover:bg-[#FFF4EC] hover:text-[#FF6B1A]"
                          >
                            <Icon className="h-4 w-4 text-[#6B7280]" aria-hidden="true" />
                            <span>{label}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div ref={accountMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setIsAccountOpen((open) => !open)}
                  aria-expanded={isAccountOpen}
                  aria-haspopup="menu"
                  aria-label="Account menu"
                  className="flex items-center gap-1.5 bg-transparent text-[#1F242D] transition-colors hover:text-[#FF6B1A]"
                >
                  <User className="h-5 w-5 shrink-0" />
                  <span className="hidden max-w-[120px] truncate text-xs font-semibold whitespace-nowrap lg:inline">
                    {isAuthenticated && authUser
                      ? `Hi, ${authUser.fullName.split(' ')[0]}`
                      : 'Sign In / Sign Up'}
                  </span>
                  <ChevronDown
                    className={`hidden h-3.5 w-3.5 text-[#6B7280] transition-transform lg:inline ${
                      isAccountOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isAccountOpen && (
                  <div
                    role="menu"
                    aria-label="Account options"
                    className="absolute top-full right-0 z-50 mt-2.5 w-60 overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-xl"
                  >
                    {isAuthenticated && authUser ? (
                      <div className="border-b border-[#F1F5F9] bg-[#F9FAFB] p-3">
                        <p className="truncate text-xs font-semibold text-[#151B26]">
                          {authUser.fullName}
                        </p>
                        <p className="truncate text-[11px] text-[#6B7280]">
                          {authUser.email}
                        </p>
                        <button
                          type="button"
                          onClick={async () => {
                            if (env.isApiMode) {
                              await authApi.logout().catch(() => undefined)
                            }
                            logout()
                            setIsAccountOpen(false)
                            toast.success('Signed out')
                          }}
                          className="mt-2 flex h-8 w-full items-center justify-center rounded-sm border border-[#D1D5DB] bg-white text-[11px] font-medium text-[#374151] transition-colors hover:border-[#DC2626] hover:text-[#DC2626]"
                        >
                          Sign Out
                        </button>
                      </div>
                    ) : (
                      <div className="border-b border-[#F1F5F9] bg-[#F9FAFB] p-3">
                        <Link
                          to="/login"
                          onClick={() => setIsAccountOpen(false)}
                          className="flex h-9 w-full items-center justify-center rounded-lg bg-[#FF6B1A] text-xs font-bold text-white transition-colors hover:bg-[#E85A0D]"
                        >
                          Sign In
                        </Link>
                        <p className="mt-2 text-center text-[11px] text-[#6B7280]">
                          New customer?{' '}
                          <Link
                            to="/register"
                            onClick={() => setIsAccountOpen(false)}
                            className="font-semibold text-[#FF6B1A] hover:underline"
                          >
                            Create account
                          </Link>
                        </p>
                      </div>
                    )}

                    <ul className="py-1.5 text-xs font-medium text-[#1F242D]">
                      {[
                        { label: 'My Account', to: '/account', icon: User },
                        { label: 'My Orders', to: '/account/orders', icon: Package },
                        { label: 'Track Order', to: '/track-order', icon: Truck },
                        { label: 'Saved Items', to: '/account/wishlist', icon: Heart },
                        { label: 'Addresses', to: '/account/addresses', icon: MapPin },
                        { label: 'My Reviews', to: '/account/reviews', icon: Star },
                        { label: 'Notifications', to: '/account/notifications', icon: Bell },
                      ].map(({ label, to, icon: Icon }) => (
                        <li key={label}>
                          <Link
                            role="menuitem"
                            to={to}
                            onClick={() => setIsAccountOpen(false)}
                            className="flex items-center gap-2.5 px-4 py-2 transition-colors hover:bg-[#FFF4EC] hover:text-[#FF6B1A]"
                          >
                            <Icon className="h-4 w-4 text-[#6B7280]" aria-hidden="true" />
                            <span>{label}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={openCartDrawer}
                className="relative flex flex-col items-center gap-0.5 text-[#1F242D] transition-colors hover:text-[#FF6B1A]"
                aria-label={`Open cart drawer (${cartCount} items)`}
              >
                <span className="relative inline-flex h-6 w-6 items-center justify-center">
                  <ShoppingBasket className="h-5 w-5" />
                  <span className="absolute -top-1.5 -right-2 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#E53935] px-1 text-[9.5px] leading-none font-medium text-white">
                    {cartCount}
                  </span>
                </span>
                <span className="hidden text-[10px] font-medium text-[#6B7280] lg:inline">
                  Cart
                </span>
              </button>
            </div>
          </div>

          {/* Mobile Search Bar (compact height) */}
          <div className="relative mt-2 md:hidden">
            <form
              onSubmit={handleSearch}
              role="search"
              className="flex items-center overflow-hidden rounded-lg border border-[#E5E7EB] bg-transparent focus-within:border-[#FF6B1A]"
            >
              <label htmlFor="mobile-product-search" className="sr-only">
                Search for products
              </label>
              <input
                id="mobile-product-search"
                type="search"
                value={searchQuery}
                onFocus={() => setIsSearchOpen(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value)
                  setIsSearchOpen(true)
                }}
                placeholder="Search for products..."
                className="h-9 w-full bg-transparent px-3 text-[13px] text-[#1F242D] placeholder:text-[#9CA3AF] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('')
                    setIsSearchOpen(false)
                  }}
                  aria-label="Clear search"
                  className="mr-1 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[#9CA3AF] hover:text-[#1F242D]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                type="submit"
                className="inline-flex h-9 w-10 shrink-0 items-center justify-center bg-[#FF6B1A] text-white transition-colors hover:bg-[#E85A0D]"
                aria-label="Search products"
              >
                <Search className="h-4 w-4" />
              </button>
            </form>
            {renderSuggestions()}
          </div>
        </div>
      </Container>
    </header>
  )
}
