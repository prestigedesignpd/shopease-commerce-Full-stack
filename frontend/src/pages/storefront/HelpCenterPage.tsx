import { useMemo, useState } from 'react'
import {
  ArrowRight,
  ChevronDown,
  CreditCard,
  Globe,
  Headphones,
  MessageSquare,
  Package,
  RotateCcw,
  Search,
  ShieldCheck,
  Truck,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { Container } from '../../components/common/Container'
import { SupportSubNav } from '../../components/support/SupportSubNav'
import { FAQ_CATEGORIES, SUPPORT_FAQS } from '../../data/mock/support.mock'

const topicCards = [
  {
    title: 'Orders & Tracking',
    desc: 'Track milestones from China consolidation to Nigerian doorstep delivery.',
    to: '/track-order',
    icon: Package,
    badge: 'Live tracking',
  },
  {
    title: 'Shipping & Delivery',
    desc: 'Compare NG stock (1–4 days) vs Air (7–21 days) & Sea freight (35–55 days).',
    to: '/shipping',
    icon: Truck,
    badge: 'Fee estimator',
  },
  {
    title: 'Returns & Refunds',
    desc: '7-day return eligibility, inspection flow, and refund timelines.',
    to: '/returns',
    icon: RotateCcw,
    badge: '7-day window',
  },
  {
    title: 'Payments & Pricing',
    desc: 'Paystack verification, locked exchange rates, and multi-currency info.',
    to: '/faqs?category=payments',
    icon: CreditCard,
    badge: 'Paystack NGN',
  },
  {
    title: 'China Sourcing',
    desc: 'Supplier QC checks in Guangzhou/Yiwu, customs & partial fulfilment.',
    to: '/faqs?category=sourcing',
    icon: Globe,
    badge: 'Cross-border',
  },
  {
    title: 'Account & Security',
    desc: 'Password resets, saved addresses, privacy & data protection (NDPR).',
    to: '/privacy',
    icon: ShieldCheck,
    badge: 'Secure',
  },
] as const

export function HelpCenterPage() {
  const [query, setQuery] = useState('')
  const [isSearchFocused, setIsSearchFocused] = useState(false)
  const [openFaqId, setOpenFaqId] = useState<string | null>(SUPPORT_FAQS[0].id)

  const matchingTopics = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    return topicCards.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.desc.toLowerCase().includes(q) ||
        t.badge.toLowerCase().includes(q)
    )
  }, [query])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return SUPPORT_FAQS.slice(0, 6)
    return SUPPORT_FAQS.filter(
      (item) =>
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q))
    )
  }, [query])

  const handleJumpToResults = () => {
    setIsSearchFocused(false)
    if (results.length > 0) setOpenFaqId(results[0].id)
    document.getElementById('faqs')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="min-h-screen w-full bg-white pb-16">
      <SupportSubNav />

      {/* Search Hero */}
      <section className="border-b border-[#EAECF0] bg-gradient-to-br from-[#FFF7F2] via-white to-[#F8FAFC] py-12 sm:py-16">
        <Container className="text-center">
          <p className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-[#FFF4EC] px-3 py-1 text-xs font-semibold text-[#FF6B1A]">
            <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
            <span>ShopEase Customer Care</span>
          </p>
          <h1 className="font-[family-name:var(--font-heading)] text-2xl font-bold tracking-tight text-[#151B26] sm:text-4xl">
            How can we help you today?
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-sm text-[#6B7280]">
            Search answers about orders, China-to-Nigeria shipping, customs, Paystack
            payments, and returns.
          </p>

          <div className="relative mx-auto mt-6 max-w-xl text-left">
            <form
              onSubmit={(e) => {
                e.preventDefault()
                handleJumpToResults()
              }}
              role="search"
              className="relative"
            >
              <Search
                className="pointer-events-none absolute top-1/2 left-4 h-4.5 w-4.5 -translate-y-1/2 text-[#9CA3AF]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setTimeout(() => setIsSearchFocused(false), 180)}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setIsSearchFocused(true)
                }}
                placeholder="Search help articles (e.g. customs, refund, Paystack, tracking)..."
                aria-label="Search help center"
                className="h-12 w-full rounded-xl border border-[#D1D5DB] bg-white pr-24 pl-11 text-sm text-[#1F242D] shadow-xs placeholder:text-[#9CA3AF] focus:border-[#FF6B1A] focus:outline-none"
              />
              <button
                type="submit"
                className="absolute top-1.5 right-1.5 h-9 rounded-lg bg-[#FF6B1A] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#E85A0D]"
              >
                Search
              </button>
            </form>

            {/* Instant Search Results Dropdown */}
            {isSearchFocused && query.trim().length > 0 && (
              <div className="absolute top-full right-0 left-0 z-30 mt-2 max-h-80 overflow-y-auto rounded-2xl border border-[#EAECF0] bg-white p-2 shadow-xl">
                {matchingTopics.length === 0 && results.length === 0 ? (
                  <div className="px-4 py-5 text-center text-xs text-[#6B7280]">
                    No help articles found for <strong className="text-[#151B26]">"{query}"</strong>.{' '}
                    <Link to="/contact" className="font-semibold text-[#FF6B1A] hover:underline">
                      Contact support
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-1">
                    {matchingTopics.map((topic) => (
                      <Link
                        key={topic.title}
                        to={topic.to}
                        onMouseDown={(e) => e.preventDefault()}
                        className="flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs transition-colors hover:bg-[#FFF4EC]"
                      >
                        <span className="font-semibold text-[#151B26]">{topic.title}</span>
                        <span className="rounded-full bg-[#F8FAFC] px-2 py-0.5 text-[10px] font-medium text-[#6B7280]">
                          {topic.badge}
                        </span>
                      </Link>
                    ))}
                    {results.slice(0, 5).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => {
                          setOpenFaqId(item.id)
                          setIsSearchFocused(false)
                          document.getElementById('faqs')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                        }}
                        className="block w-full rounded-xl px-3 py-2 text-left text-xs transition-colors hover:bg-[#FFF4EC]"
                      >
                        <span className="block font-semibold text-[#151B26]">{item.question}</span>
                        <span className="mt-0.5 line-clamp-1 text-[11px] text-[#6B7280]">{item.answer}</span>
                      </button>
                    ))}
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={handleJumpToResults}
                      className="block w-full border-t border-[#F1F5F9] pt-2 pb-1 text-center text-xs font-semibold text-[#FF6B1A] hover:underline"
                    >
                      View all {results.length} matching result{results.length === 1 ? '' : 's'}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-[#6B7280]">
            <span>Popular:</span>
            {['Track order', 'Customs', 'Refund', 'Paystack', 'Air freight'].map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => {
                  setQuery(term)
                  setIsSearchFocused(true)
                }}
                className="rounded-full border border-[#E5E7EB] bg-white px-2.5 py-1 font-medium text-[#374151] transition-colors hover:border-[#FF6B1A] hover:text-[#FF6B1A]"
              >
                {term}
              </button>
            ))}
          </div>
        </Container>
      </section>

      <Container className="py-10 sm:py-12">
        {/* Quick Topic Grid */}
        <section>
          <div className="mb-5 flex items-baseline justify-between">
            <h2 className="font-[family-name:var(--font-heading)] text-lg font-semibold text-[#151B26] sm:text-xl">
              Browse by Topic
            </h2>
            <Link
              to="/faqs"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#FF6B1A] hover:underline"
            >
              <span>All FAQs ({SUPPORT_FAQS.length})</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {topicCards.map(({ title, desc, to, icon: Icon, badge }) => (
              <Link
                key={title}
                to={to}
                className="group flex flex-col rounded-2xl border border-[#EAECF0] bg-white p-5 transition-all hover:border-[#FFC5A0] hover:shadow-md"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF4EC] text-[#FF6B1A] transition-colors group-hover:bg-[#FF6B1A] group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="rounded-full bg-[#F8FAFC] px-2.5 py-0.5 text-[10.5px] font-medium text-[#4B5563]">
                    {badge}
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-[#151B26] group-hover:text-[#FF6B1A]">
                  {title}
                </h3>
                <p className="mt-1 flex-1 text-xs leading-relaxed text-[#6B7280]">{desc}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[#FF6B1A]">
                  Explore
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Top / Search-Filtered FAQs */}
        <section id="faqs" className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.4fr)_320px]">
          <div>
            <div className="mb-4 flex items-baseline justify-between">
              <h2 className="font-[family-name:var(--font-heading)] text-lg font-semibold text-[#151B26] sm:text-xl">
                {query.trim() ? `Search Results (${results.length})` : 'Most Asked Questions'}
              </h2>
              {query.trim() && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="text-xs font-medium text-[#FF6B1A] hover:underline"
                >
                  Clear search
                </button>
              )}
            </div>

            {results.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#D1D5DB] p-8 text-center">
                <p className="text-sm font-semibold text-[#1F242D]">
                  No answers matched "{query}"
                </p>
                <p className="mt-1 text-xs text-[#6B7280]">
                  Try another keyword or reach out directly to our support team.
                </p>
                <Link
                  to="/contact"
                  className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#FF6B1A] px-4 text-xs font-semibold text-white hover:bg-[#E85A0D]"
                >
                  Contact Support
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-[#F1F5F9] rounded-2xl border border-[#EAECF0] bg-white">
                {results.map((item) => {
                  const open = openFaqId === item.id
                  const cat = FAQ_CATEGORIES.find((c) => c.id === item.category)
                  return (
                    <div key={item.id} className="px-5 py-4">
                      <button
                        type="button"
                        aria-expanded={open}
                        onClick={() => setOpenFaqId(open ? null : item.id)}
                        className="flex w-full items-start justify-between gap-3 text-left"
                      >
                        <div>
                          <span className="mb-1 block text-[10.5px] font-medium text-[#FF6B1A]">
                            {cat?.label}
                          </span>
                          <span className="text-sm font-semibold text-[#151B26]">
                            {item.question}
                          </span>
                        </div>
                        <ChevronDown
                          className={`mt-1 h-4 w-4 shrink-0 text-[#6B7280] transition-transform ${
                            open ? 'rotate-180 text-[#FF6B1A]' : ''
                          }`}
                        />
                      </button>
                      {open && (
                        <p className="mt-2.5 text-xs leading-relaxed text-[#4B5563] sm:text-sm">
                          {item.answer}
                        </p>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Right Support Sidebar */}
          <aside className="space-y-4">
            <div className="rounded-2xl border border-[#EAECF0] bg-[#F8FAFC] p-5">
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-[#047857]">
                <span className="h-2 w-2 rounded-full bg-[#10B981]" aria-hidden="true" />
                Support Team Online
              </div>
              <h3 className="text-base font-semibold text-[#151B26]">
                Still need help?
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#6B7280]">
                Typical reply time is under 2 hours during business hours (Mon–Sat,
                8:30 AM – 6:00 PM WAT).
              </p>
              <div className="mt-4 space-y-2">
                <Link
                  to="/contact"
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#FF6B1A] text-xs font-semibold text-white transition-colors hover:bg-[#E85A0D]"
                >
                  <MessageSquare className="h-4 w-4" />
                  <span>Submit a Support Request</span>
                </Link>
                <a
                  href="tel:08034567890"
                  className="inline-flex h-10 w-full items-center justify-center rounded-xl border border-[#D1D5DB] bg-white text-xs font-semibold text-[#1F242D] transition-colors hover:bg-[#F3F4F6]"
                >
                  Call 0803 456 7890
                </a>
              </div>
            </div>

            <div className="rounded-2xl border border-[#EAECF0] bg-white p-5">
              <h3 className="text-xs font-semibold tracking-wider text-[#6B7280] uppercase">
                Quick Policy Links
              </h3>
              <ul className="mt-3 space-y-2 text-xs font-medium text-[#374151]">
                <li>
                  <Link to="/shipping" className="flex items-center justify-between hover:text-[#FF6B1A]">
                    <span>Shipping &amp; Customs Guide</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </li>
                <li>
                  <Link to="/returns" className="flex items-center justify-between hover:text-[#FF6B1A]">
                    <span>7-Day Return &amp; Refund Policy</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </li>
                <li>
                  <Link to="/terms" className="flex items-center justify-between hover:text-[#FF6B1A]">
                    <span>Terms &amp; Conditions</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </li>
                <li>
                  <Link to="/privacy" className="flex items-center justify-between hover:text-[#FF6B1A]">
                    <span>Privacy Policy (NDPR)</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </li>
              </ul>
            </div>
          </aside>
        </section>
      </Container>
    </div>
  )
}
