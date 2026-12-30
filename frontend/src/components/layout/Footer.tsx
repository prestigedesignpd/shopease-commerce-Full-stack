import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowUp, ChevronDown, Globe, Mail } from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { paymentAssets } from '../../assets'
import { SUPPORTED_CURRENCIES, useCurrencyStore } from '../../stores/currency.store'
import { SUPPORTED_LANGUAGES, usePreferencesStore } from '../../stores/preferences.store'
import { BrandLogo } from '../common/BrandLogo'
import { Container } from '../common/Container'
import { CurrencyFlag } from '../common/CurrencyFlag'

const footerColumns = [
  {
    heading: 'Get to Know Us',
    links: [
      { label: 'About ShopEase', to: '/about' },
      { label: 'China-to-Nigeria Sourcing', to: '/products' },
      { label: 'Nigeria Warehouse Stock', to: '/products?source=NIGERIA' },
      { label: 'Flash Deals & Promos', to: '/deals' },
      { label: 'Contact Us', to: '/contact' },
    ],
  },
  {
    heading: 'Shop by Category',
    links: [
      { label: 'Phones & Accessories', to: '/categories/phones-accessories' },
      { label: 'Electronics & Gadgets', to: '/categories/electronics' },
      { label: 'Fashion & Clothing', to: '/categories/fashion-clothing' },
      { label: 'Home & Living', to: '/categories/home-living' },
      { label: 'Beauty & Personal Care', to: '/categories/beauty-personal-care' },
      { label: 'Sports & Outdoors', to: '/categories/sports-outdoors' },
    ],
  },
  {
    heading: 'Customer Service',
    links: [
      { label: 'Your Account', to: '/account' },
      { label: 'Your Orders', to: '/account/orders' },
      { label: 'Track Your Order', to: '/track-order' },
      { label: 'Shipping & Delivery Info', to: '/shipping' },
      { label: 'Returns & Refunds', to: '/returns' },
      { label: 'FAQs', to: '/faqs' },
      { label: 'Help Center', to: '/help' },
    ],
  },
  {
    heading: 'Payments & Fulfilment',
    links: [
      { label: 'Pay in Nigerian Naira (₦)', to: '/products' },
      { label: 'Paystack Secure Checkout', to: '/cart' },
      { label: 'Air & Sea Freight Estimates', to: '/shipping' },
      { label: 'Saved Addresses', to: '/account/addresses' },
      { label: 'My Wishlist', to: '/account/wishlist' },
    ],
  },
]

export function Footer() {
  const [email, setEmail] = useState('')
  const [isCurrencyOpen, setIsCurrencyOpen] = useState(false)
  const [isLanguageOpen, setIsLanguageOpen] = useState(false)
  const currencyRef = useRef<HTMLDivElement>(null)
  const languageRef = useRef<HTMLDivElement>(null)

  const currencyCode = useCurrencyStore((s) => s.currencyCode)
  const setCurrencyCode = useCurrencyStore((s) => s.setCurrencyCode)
  const activeCurrency =
    SUPPORTED_CURRENCIES.find((c) => c.code === currencyCode) ?? SUPPORTED_CURRENCIES[0]

  const language = usePreferencesStore((s) => s.language)
  const setLanguage = usePreferencesStore((s) => s.setLanguage)
  const activeLanguage =
    SUPPORTED_LANGUAGES.find((l) => l.code === language) ?? SUPPORTED_LANGUAGES[0]

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as Node
      if (currencyRef.current && !currencyRef.current.contains(target)) {
        setIsCurrencyOpen(false)
      }
      if (languageRef.current && !languageRef.current.contains(target)) {
        setIsLanguageOpen(false)
      }
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsCurrencyOpen(false)
        setIsLanguageOpen(false)
      }
    }
    document.addEventListener('mousedown', onDocClick)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onDocClick)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  const handleSubscribe = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!email.trim() || !email.includes('@')) {
      toast.error('Please enter a valid email address.')
      return
    }
    toast.success('Thanks for subscribing to ShopEase updates!')
    setEmail('')
  }

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer className="mt-10 text-white">
      {/* Tier 1: Back to top bar (Amazon-style) */}
      <button
        type="button"
        onClick={scrollToTop}
        className="flex w-full items-center justify-center gap-2 bg-[#252F40] py-3 text-xs font-semibold text-white/90 transition-colors hover:bg-[#303C52] hover:text-white"
      >
        <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Back to top</span>
      </button>

      {/* Tier 2: Main navigation columns + Newsletter */}
      <div className="bg-[#1A2230]">
        <Container className="py-10">
          <div className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-4 lg:grid-cols-[1fr_1fr_1fr_1fr_1.45fr]">
            {footerColumns.map((col) => (
              <div key={col.heading}>
                <h3 className="mb-3 text-xs font-bold tracking-wide text-white uppercase">
                  {col.heading}
                </h3>
                <ul className="space-y-2 text-xs text-white/70">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        to={link.to}
                        className="transition-colors hover:text-[#FF6B1A] hover:underline"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            {/* Newsletter + Socials */}
            <div className="col-span-2 md:col-span-4 lg:col-span-1">
              <h3 className="mb-2 text-xs font-bold tracking-wide text-white uppercase">
                Stay Updated
              </h3>
              <p className="mb-3 text-xs leading-relaxed text-white/70">
                Get flash deal alerts, new China arrivals, and exclusive NGN offers straight to your inbox.
              </p>
              <form
                onSubmit={handleSubscribe}
                className="flex items-center overflow-hidden rounded-xl border border-white/15 bg-white/10 p-1 backdrop-blur-xs transition-all focus-within:border-[#FF6B1A] focus-within:bg-white/15 focus-within:ring-2 focus-within:ring-[#FF6B1A]/30"
              >
                <label htmlFor="newsletter-email" className="sr-only">
                  Email address
                </label>
                <Mail className="ml-2.5 h-4 w-4 shrink-0 text-white/55" aria-hidden="true" />
                <input
                  id="newsletter-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="h-9 min-w-0 flex-1 bg-transparent px-2.5 text-xs text-white placeholder:text-white/50 focus:outline-none"
                />
                <button
                  type="submit"
                  className="h-9 shrink-0 rounded-lg bg-[#FF6B1A] px-4 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#E85A0D]"
                >
                  Subscribe
                </button>
              </form>

              <div className="mt-5">
                <p className="mb-2.5 text-[11px] font-semibold text-white/60">
                  Follow ShopEase
                </p>
                <div className="flex items-center gap-3 text-white/80">
                  <a
                    href="#facebook"
                    onClick={(e) => e.preventDefault()}
                    aria-label="ShopEase on Facebook"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-[#FF6B1A] hover:text-white"
                  >
                    <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
                    </svg>
                  </a>
                  <a
                    href="#x"
                    onClick={(e) => e.preventDefault()}
                    aria-label="ShopEase on X"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-[#FF6B1A] hover:text-white"
                  >
                    <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                  </a>
                  <a
                    href="#instagram"
                    onClick={(e) => e.preventDefault()}
                    aria-label="ShopEase on Instagram"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-[#FF6B1A] hover:text-white"
                  >
                    <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" />
                    </svg>
                  </a>
                  <a
                    href="#youtube"
                    onClick={(e) => e.preventDefault()}
                    aria-label="ShopEase on YouTube"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-[#FF6B1A] hover:text-white"
                  >
                    <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                    </svg>
                  </a>
                  <a
                    href="#tiktok"
                    onClick={(e) => e.preventDefault()}
                    aria-label="ShopEase on TikTok"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-[#FF6B1A] hover:text-white"
                  >
                    <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.76a8.26 8.26 0 0 0 4.76 1.5v-3.4a4.85 4.85 0 0 1-1-.17z" />
                    </svg>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </div>

      {/* Tier 3: Brand, Currency, Language & Payment Methods Strip */}
      <div className="border-t border-white/10 bg-[#151B26]">
        <Container className="flex flex-col items-center justify-between gap-4 py-5 md:flex-row">
          <div className="flex flex-wrap items-center justify-center gap-5 md:justify-start">
            <Link to="/" aria-label="ShopEase Home">
              <BrandLogo variant="dark" size="md" />
            </Link>

            {/* Currency Switcher (no background, opens upward) */}
            <div ref={currencyRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setIsCurrencyOpen((open) => !open)
                  setIsLanguageOpen(false)
                }}
                aria-haspopup="listbox"
                aria-expanded={isCurrencyOpen}
                aria-label="Switch currency"
                className="inline-flex items-center gap-1.5 bg-transparent text-xs font-medium text-white/90 transition-colors hover:text-[#FF6B1A]"
              >
                <CurrencyFlag
                  countryCode={activeCurrency.countryCode}
                  label={`${activeCurrency.name} flag`}
                  className="h-3.5 w-5"
                />
                <span>
                  {activeCurrency.code} ({activeCurrency.symbol})
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-white/60 transition-transform ${
                    isCurrencyOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {isCurrencyOpen && (
                <div
                  role="listbox"
                  aria-label="Select currency"
                  className="absolute bottom-full left-0 z-50 mb-1.5 max-h-56 w-48 overflow-y-auto rounded-none border border-[#D1D5DB] bg-white py-1 text-[#1F242D] shadow-lg [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden sm:w-56"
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

            {/* Language Switcher (no background, opens upward) */}
            <div ref={languageRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setIsLanguageOpen((open) => !open)
                  setIsCurrencyOpen(false)
                }}
                aria-haspopup="listbox"
                aria-expanded={isLanguageOpen}
                aria-label="Switch language"
                className="inline-flex items-center gap-1.5 bg-transparent text-xs font-medium text-white/90 transition-colors hover:text-[#FF6B1A]"
              >
                <Globe className="h-3.5 w-3.5 text-white/75" aria-hidden="true" />
                <span>{activeLanguage.name}</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-white/60 transition-transform ${
                    isLanguageOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {isLanguageOpen && (
                <div
                  role="listbox"
                  aria-label="Select language"
                  className="absolute bottom-full left-0 z-50 mb-2 w-48 overflow-hidden rounded-xl border border-[#E5E7EB] bg-white py-1.5 text-[#1F242D] shadow-xl"
                >
                  <p className="border-b border-[#F1F5F9] px-3 py-1.5 text-[10px] font-bold tracking-wide text-[#6B7280] uppercase">
                    Select Language
                  </p>
                  {SUPPORTED_LANGUAGES.map((lang) => {
                    const selected = lang.code === language
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        onClick={() => {
                          setLanguage(lang.code)
                          setIsLanguageOpen(false)
                          toast.success(`Language changed to ${lang.name}`)
                        }}
                        className={`flex w-full items-center justify-between px-3 py-2 text-left text-xs transition-colors ${
                          selected
                            ? 'bg-[#FFF4EC] font-bold text-[#FF6B1A]'
                            : 'text-[#1F242D] hover:bg-[#F8FAFC]'
                        }`}
                      >
                        <span>{lang.nativeLabel}</span>
                        <span className="font-mono text-[10px] text-[#6B7280] uppercase">
                          {lang.code}
                        </span>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Payment images in one single row with white background */}
          <div className="flex shrink-0 flex-nowrap items-center gap-2 overflow-x-auto">
            {[
              { src: paymentAssets.visa, alt: 'Visa' },
              { src: paymentAssets.mastercard, alt: 'Mastercard' },
              { src: paymentAssets.paystack, alt: 'Paystack' },
              { src: paymentAssets.stripe, alt: 'Stripe' },
            ].map((item) => (
              <div
                key={item.alt}
                className="flex h-7 w-12 shrink-0 items-center justify-center rounded bg-white px-1.5 py-0.5"
              >
                <img
                  src={item.src}
                  alt={item.alt}
                  className="h-full w-full object-contain"
                />
              </div>
            ))}
          </div>
        </Container>
      </div>

      {/* Tier 4: Bottom Legal Strip */}
      <div className="border-t border-white/5 bg-[#0F141D]">
        <Container className="flex flex-col items-center justify-between gap-2 py-4 text-[11px] text-white/55 sm:flex-row">
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
            <Link to="/privacy" className="hover:text-white hover:underline">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-white hover:underline">
              Terms of Use
            </Link>
            <Link to="/cookies" className="hover:text-white hover:underline">
              Cookie Settings
            </Link>
            <Link to="/help" className="hover:text-white hover:underline">
              Help &amp; FAQs
            </Link>
          </div>
          <p>© {new Date().getFullYear()} ShopEase Nigeria. All rights reserved.</p>
        </Container>
      </div>
    </footer>
  )
}
