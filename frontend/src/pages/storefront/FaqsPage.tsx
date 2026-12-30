import { useEffect, useMemo, useState } from 'react'
import { ChevronDown, Search, ThumbsDown, ThumbsUp } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { Container } from '../../components/common/Container'
import { SupportSubNav } from '../../components/support/SupportSubNav'
import { env } from '../../config/env'
import {
  FAQ_CATEGORIES,
  SUPPORT_FAQS,
  type FaqCategoryId,
} from '../../data/mock/support.mock'
import { supportApi } from '../../services/api/support.api'

export function FaqsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialCat = searchParams.get('category') as FaqCategoryId | 'all' | null
  const [selectedCategory, setSelectedCategory] = useState<FaqCategoryId | 'all'>(
    initialCat && (initialCat === 'all' || FAQ_CATEGORIES.some((c) => c.id === initialCat))
      ? initialCat
      : 'all'
  )
  const [query, setQuery] = useState('')
  const [liveFaqs, setLiveFaqs] = useState<typeof SUPPORT_FAQS | null>(null)
  const [openId, setOpenId] = useState<string | null>(SUPPORT_FAQS[0].id)
  const [feedback, setFeedback] = useState<Record<string, 'up' | 'down'>>({})

  useEffect(() => {
    if (!env.isApiMode) return
    let active = true
    supportApi
      .listFaqs()
      .then((rows) => {
        if (!active || !Array.isArray(rows) || rows.length === 0) return
        const mapped = (
          rows as Array<{
            id: string
            category: string
            question: string
            answer: string
            tags?: string[]
          }>
        ).map((f) => ({
          id: f.id,
          category: (FAQ_CATEGORIES.some((c) => c.id === f.category.toLowerCase())
            ? f.category.toLowerCase()
            : 'orders') as FaqCategoryId,
          question: f.question,
          answer: f.answer,
          tags: Array.isArray(f.tags) ? f.tags : [],
        }))
        setLiveFaqs(mapped)
        if (mapped[0]) setOpenId(mapped[0].id)
      })
      .catch(() => {
        // Keep static FAQs fallback if request fails
      })
    return () => {
      active = false
    }
  }, [])

  const faqList = env.isApiMode && liveFaqs && liveFaqs.length > 0 ? liveFaqs : SUPPORT_FAQS

  const filteredFaqs = useMemo(() => {
    const q = query.trim().toLowerCase()
    return faqList.filter((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false
      if (!q) return true
      return (
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q))
      )
    })
  }, [faqList, selectedCategory, query])

  const handleSelectCategory = (cat: FaqCategoryId | 'all') => {
    setSelectedCategory(cat)
    if (cat === 'all') {
      searchParams.delete('category')
    } else {
      searchParams.set('category', cat)
    }
    setSearchParams(searchParams, { replace: true })
  }

  return (
    <div className="min-h-screen w-full bg-white pb-16">
      <SupportSubNav />

      <Container className="py-8 sm:py-12">
        <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[#EAECF0] pb-6 md:flex-row md:items-end">
          <div>
            <h1 className="font-[family-name:var(--font-heading)] text-2xl font-bold tracking-tight text-[#151B26] sm:text-3xl">
              Frequently Asked Questions
            </h1>
            <p className="mt-1 text-sm text-[#6B7280]">
              {SUPPORT_FAQS.length} detailed answers covering orders, China-to-Nigeria
              shipping, Paystack payments, returns, and account security.
            </p>
          </div>
          <div className="relative w-full md:w-80">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter FAQs..."
              aria-label="Filter FAQs"
              className="h-10 w-full rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] pr-3 pl-9 text-xs text-[#1F242D] placeholder:text-[#9CA3AF] focus:border-[#FF6B1A] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[248px_minmax(0,1fr)]">
          {/* Category Filter Rail */}
          <aside>
            <div className="sticky top-[116px] space-y-1 rounded-2xl border border-[#EAECF0] bg-[#F8FAFC] p-3">
              <button
                type="button"
                onClick={() => handleSelectCategory('all')}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium transition-colors ${
                  selectedCategory === 'all'
                    ? 'bg-[#FF6B1A] text-white'
                    : 'text-[#374151] hover:bg-white'
                }`}
              >
                <span>All Categories</span>
                <span className="opacity-80">{SUPPORT_FAQS.length}</span>
              </button>
              {FAQ_CATEGORIES.map((cat) => {
                const count = SUPPORT_FAQS.filter((f) => f.category === cat.id).length
                const active = selectedCategory === cat.id
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleSelectCategory(cat.id)}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium transition-colors ${
                      active
                        ? 'bg-[#FF6B1A] text-white'
                        : 'text-[#374151] hover:bg-white'
                    }`}
                  >
                    <span>{cat.label}</span>
                    <span className="opacity-80">{count}</span>
                  </button>
                )
              })}
            </div>
          </aside>

          {/* FAQ Accordion List */}
          <div>
            {filteredFaqs.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#D1D5DB] p-12 text-center">
                <p className="text-sm font-semibold text-[#151B26]">No FAQs found</p>
                <p className="mt-1 text-xs text-[#6B7280]">
                  Try clearing your search or choosing another category.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery('')
                    handleSelectCategory('all')
                  }}
                  className="mt-4 inline-flex h-9 items-center rounded-lg bg-[#FF6B1A] px-4 text-xs font-semibold text-white hover:bg-[#E85A0D]"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="divide-y divide-[#F1F5F9] rounded-2xl border border-[#EAECF0] bg-white">
                {filteredFaqs.map((item) => {
                  const open = openId === item.id
                  const vote = feedback[item.id]
                  const cat = FAQ_CATEGORIES.find((c) => c.id === item.category)
                  return (
                    <article key={item.id} className="px-5 py-4 sm:px-6">
                      <button
                        type="button"
                        aria-expanded={open}
                        onClick={() => setOpenId(open ? null : item.id)}
                        className="flex w-full items-start justify-between gap-4 text-left"
                      >
                        <div>
                          <span className="mb-1 inline-block text-[10.5px] font-semibold tracking-wide text-[#FF6B1A] uppercase">
                            {cat?.label}
                          </span>
                          <h2 className="text-sm font-semibold text-[#151B26] sm:text-[15px]">
                            {item.question}
                          </h2>
                        </div>
                        <ChevronDown
                          className={`mt-1 h-4 w-4 shrink-0 text-[#6B7280] transition-transform ${
                            open ? 'rotate-180 text-[#FF6B1A]' : ''
                          }`}
                        />
                      </button>

                      {open && (
                        <div className="mt-3 space-y-3">
                          <p className="text-xs leading-relaxed text-[#4B5563] sm:text-sm">
                            {item.answer}
                          </p>
                          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-[11px] text-[#6B7280]">
                            <div className="flex items-center gap-2">
                              <span>Was this helpful?</span>
                              <button
                                type="button"
                                onClick={() => setFeedback((prev) => ({ ...prev, [item.id]: 'up' }))}
                                aria-label="Mark helpful"
                                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 transition-colors ${
                                  vote === 'up'
                                    ? 'border-[#10B981] bg-[#ECFDF5] text-[#047857]'
                                    : 'border-[#E5E7EB] hover:border-[#10B981]'
                                }`}
                              >
                                <ThumbsUp className="h-3 w-3" /> Yes
                              </button>
                              <button
                                type="button"
                                onClick={() => setFeedback((prev) => ({ ...prev, [item.id]: 'down' }))}
                                aria-label="Mark not helpful"
                                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 transition-colors ${
                                  vote === 'down'
                                    ? 'border-[#EF4444] bg-[#FEF2F2] text-[#B91C1C]'
                                    : 'border-[#E5E7EB] hover:border-[#EF4444]'
                                }`}
                              >
                                <ThumbsDown className="h-3 w-3" /> No
                              </button>
                            </div>
                            {vote === 'down' && (
                              <Link to="/contact" className="font-medium text-[#FF6B1A] hover:underline">
                                Ask our support team →
                              </Link>
                            )}
                          </div>
                        </div>
                      )}
                    </article>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </Container>
    </div>
  )
}
