import { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Download,
  Flag,
  MessageSquare,
  Search,
  SlidersHorizontal,
  Star,
  ThumbsUp,
  Trash2,
} from 'lucide-react'
import { toast } from 'sonner'
import { EmptyState } from '../../components/admin/AdminStateViews'
import { env } from '../../config/env'
import { mockProducts } from '../../data/mock/products.mock'
import { adminApi } from '../../services/api/admin.api'
import type { NormalizedApiError } from '../../types/api'
import { formatNaira } from '../../utils/currency'

type ReviewModStatus = 'Approved' | 'Pending' | 'Flagged'

interface AdminReviewRow {
  id: string
  product: string
  productPrice: number
  productImage: string
  customer: string
  email: string
  rating: number
  comment: string
  date: string
  status: ReviewModStatus
  orderRef: string
}

const initialReviews: AdminReviewRow[] = [
  { id: 'r1', product: "Men's Running Sneakers", productPrice: 45000, productImage: mockProducts[30].image, customer: 'Chioma Okafor', email: 'chioma@example.com', rating: 5, comment: 'Excellent quality! Very comfortable and stylish. I highly recommend this product.', date: 'Nov 4, 2025 · 10:24 AM', status: 'Approved', orderRef: '#SH-1001' },
  { id: 'r2', product: 'Wireless Headphones', productPrice: 34999, productImage: mockProducts[6].image, customer: 'Adekunle James', email: 'adejames@example.com', rating: 5, comment: 'Great sound and long battery life.', date: 'Nov 3, 2025 · 08:17 PM', status: 'Approved', orderRef: '#SH-1002' },
  { id: 'r3', product: 'Laptop Backpack', productPrice: 16999, productImage: mockProducts[7].image, customer: 'Zainab Mohammed', email: 'zainab@example.com', rating: 4, comment: 'Spacious and stylish for daily commute.', date: 'Nov 3, 2025 · 05:32 PM', status: 'Approved', orderRef: '#SH-1003' },
  { id: 'r4', product: 'Smart Watch (Black)', productPrice: 14999, productImage: mockProducts[1].image, customer: 'Emeka Nwosu', email: 'emeka@example.com', rating: 4, comment: 'Good value for money.', date: 'Nov 2, 2025 · 07:45 PM', status: 'Pending', orderRef: '#SH-1004' },
  { id: 'r5', product: 'Smartphone 128GB', productPrice: 389999, productImage: mockProducts[8].image, customer: 'Ifeoma Daniels', email: 'ifeoma@example.com', rating: 5, comment: 'Fast performance and crisp display!', date: 'Nov 2, 2025 · 01:20 PM', status: 'Approved', orderRef: '#SH-1005' },
  { id: 'r6', product: 'Casual Slippers', productPrice: 6999, productImage: mockProducts[9].image, customer: 'Ruth Okoro', email: 'ruth@example.com', rating: 3, comment: 'Good quality but runs slightly small.', date: 'Nov 1, 2025 · 06:28 PM', status: 'Flagged', orderRef: '#SH-1006' },
]

const statusBadge: Record<ReviewModStatus, string> = {
  Approved: 'bg-[#DCFCE7] text-[#15803D]',
  Pending: 'bg-[#FEF3C7] text-[#B45309]',
  Flagged: 'bg-[#FEE2E2] text-[#B91C1C]',
}

interface ApiReviewRow {
  id: string
  rating: number
  comment: string
  status?: string | null
  created_at?: string | null
  product?: { name?: string } | Array<{ name?: string }> | null
  user?: { full_name?: string; email?: string } | Array<{ full_name?: string; email?: string }> | null
}

function mapApiReview(row: ApiReviewRow): AdminReviewRow {
  const prod = Array.isArray(row.product) ? row.product[0] : row.product
  const usr = Array.isArray(row.user) ? row.user[0] : row.user
  const status: ReviewModStatus =
    row.status === 'approved' ? 'Approved' : row.status === 'flagged' ? 'Flagged' : 'Pending'
  return {
    id: row.id,
    product: prod?.name ?? 'Product',
    productPrice: 0,
    productImage: '',
    customer: usr?.full_name ?? 'Customer',
    email: usr?.email ?? '—',
    rating: Number(row.rating ?? 5),
    comment: row.comment,
    date: row.created_at
      ? new Date(row.created_at).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })
      : '—',
    status,
    orderRef: '—',
  }
}

export function AdminReviewsPage() {
  const [reviews, setReviews] = useState<AdminReviewRow[]>(
    env.isApiMode ? [] : initialReviews
  )
  const [selectedId, setSelectedId] = useState(env.isApiMode ? '' : initialReviews[0].id)

  useEffect(() => {
    if (!env.isApiMode) return
    let active = true
    adminApi
      .listReviews()
      .then((rows) => {
        if (!active) return
        const mapped = (rows as ApiReviewRow[]).map(mapApiReview)
        setReviews(mapped)
        if (mapped[0]) setSelectedId(mapped[0].id)
      })
      .catch((err) => {
        if (!active) return
        const apiErr = err as NormalizedApiError
        toast.error(apiErr.message || 'Unable to load reviews from Supabase.')
      })
    return () => {
      active = false
    }
  }, [])
  const [statusFilter, setStatusFilter] = useState<'All' | ReviewModStatus>('All')
  const [ratingFilter, setRatingFilter] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')

  const filtered = useMemo(() => {
    return reviews.filter((r) => {
      if (statusFilter !== 'All' && r.status !== statusFilter) return false
      if (ratingFilter !== 'All' && r.rating !== Number(ratingFilter)) return false
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase()
        return (
          r.product.toLowerCase().includes(q) ||
          r.customer.toLowerCase().includes(q) ||
          r.comment.toLowerCase().includes(q)
        )
      }
      return true
    })
  }, [reviews, statusFilter, ratingFilter, searchQuery])

  const selected = reviews.find((r) => r.id === selectedId) ?? reviews[0]

  const updateStatus = async (id: string, status: ReviewModStatus) => {
    try {
      if (env.isApiMode) {
        const apiStatus = status === 'Approved' ? 'approved' : status === 'Flagged' ? 'flagged' : 'pending'
        await adminApi.moderateReview(id, { status: apiStatus })
      }
      setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)))
      toast.success(`Review marked as ${status}`)
    } catch (err) {
      const apiErr = err as NormalizedApiError
      toast.error(apiErr.message || 'Failed to update review.')
    }
  }

  const removeReview = async (id: string) => {
    if (!window.confirm('Delete this review permanently?')) return
    try {
      if (env.isApiMode) {
        await adminApi.deleteReview(id)
      }
      const next = reviews.filter((r) => r.id !== id)
      setReviews(next)
      if (selectedId === id) setSelectedId(next[0]?.id ?? '')
      toast.success('Review removed')
    } catch (err) {
      const apiErr = err as NormalizedApiError
      toast.error(apiErr.message || 'Failed to delete review.')
    }
  }

  const avgRating = useMemo(() => {
    if (reviews.length === 0) return '0.0'
    return (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
  }, [reviews])

  const handleExportCsv = () => {
    const header = ['ID', 'Product', 'Customer', 'Email', 'Rating', 'Comment', 'Status', 'Date']
    const rows = filtered.map((r) => [
      r.id,
      `"${r.product}"`,
      `"${r.customer}"`,
      r.email,
      r.rating,
      `"${r.comment.replace(/"/g, '""')}"`,
      r.status,
      `"${r.date}"`,
    ])
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `shopease-reviews-${new Date().toISOString().slice(0, 10)}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    toast.success(`Exported ${filtered.length} reviews to CSV`)
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Reviews &amp; Ratings Management
          </h1>
          <p className="text-xs text-[#64748B]">
            Moderate, approve, flag, and export customer product reviews.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex h-10 items-center gap-1.5 rounded-none bg-indigo-600 px-4 text-xs font-bold text-white hover:bg-indigo-700"
        >
          <Download className="h-4 w-4" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
        <div className="flex items-center gap-3 rounded-none border border-[#EAECF0] bg-white p-4">
          <MessageSquare className="h-5 w-5 shrink-0 text-indigo-600" />
          <div>
            <p className="text-[11px] text-[#64748B]">Total Reviews</p>
            <p className="text-xl font-extrabold text-slate-900">{reviews.length}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-none border border-[#EAECF0] bg-white p-4">
          <Star className="h-5 w-5 shrink-0 text-[#F59E0B]" />
          <div>
            <p className="text-[11px] text-[#64748B]">Average Rating</p>
            <p className="text-xl font-extrabold text-slate-900">{avgRating} / 5.0</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-none border border-[#EAECF0] bg-white p-4">
          <ThumbsUp className="h-5 w-5 shrink-0 text-[#16A34A]" />
          <div>
            <p className="text-[11px] text-[#64748B]">Approved</p>
            <p className="text-xl font-extrabold text-slate-900">
              {reviews.filter((r) => r.status === 'Approved').length}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-none border border-[#EAECF0] bg-white p-4">
          <AlertTriangle className="h-5 w-5 shrink-0 text-[#DC2626]" />
          <div>
            <p className="text-[11px] text-[#64748B]">Flagged</p>
            <p className="text-xl font-extrabold text-slate-900">
              {reviews.filter((r) => r.status === 'Flagged').length}
            </p>
          </div>
        </div>
      </div>

      {/* Main 2-Column Content */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_300px]">
        <section className="overflow-hidden rounded-none border border-[#CBD5E1] bg-white">
          <div className="space-y-2.5 border-b border-[#E2E8F0] p-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative min-w-[200px] flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search reviews, products, or customers..."
                  className="h-9 w-full rounded-none border border-[#CBD5E1] bg-[#F8FAFC] pr-3 pl-9 text-xs focus:border-indigo-600 focus:bg-white focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  setStatusFilter('All')
                  setRatingFilter('All')
                  setSearchQuery('')
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-none border border-[#CBD5E1] bg-white px-3 text-xs font-semibold text-[#334155] hover:border-indigo-600 hover:text-indigo-600"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'All' | ReviewModStatus)}
                className="h-9 rounded-none border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold text-[#334155]"
              >
                <option value="All">All Status</option>
                <option value="Approved">Approved</option>
                <option value="Pending">Pending</option>
                <option value="Flagged">Flagged</option>
              </select>

              <select
                aria-label="Filter by rating"
                value={ratingFilter}
                onChange={(e) => setRatingFilter(e.target.value)}
                className="h-9 rounded-none border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold text-[#334155]"
              >
                <option value="All">All Ratings</option>
                <option value="5">5 Stars</option>
                <option value="4">4 Stars</option>
                <option value="3">3 Stars</option>
                <option value="2">2 Stars</option>
                <option value="1">1 Star</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[740px] text-left text-xs">
              <thead>
                <tr className="border-b border-[#CBD5E1] bg-slate-800 text-[11px] font-bold tracking-wide text-white uppercase">
                  <th className="px-4 py-3">Product</th>
                  <th className="px-3 py-3">Customer</th>
                  <th className="px-3 py-3">Rating</th>
                  <th className="px-3 py-3">Review</th>
                  <th className="px-3 py-3">Date</th>
                  <th className="px-3 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6}>
                      <EmptyState
                        title="No matching reviews"
                        description="No customer reviews matched your current search or rating filters."
                      />
                    </td>
                  </tr>
                ) : filtered.map((rev, idx) => {
                  const active = rev.id === selected?.id
                  return (
                    <tr
                      key={rev.id}
                      onClick={() => setSelectedId(rev.id)}
                      className={`cursor-pointer transition-colors hover:bg-[#DBEAFE]/55 ${
                        active
                          ? 'bg-[#DBEAFE]/50'
                          : idx % 2 === 0
                            ? 'bg-white'
                            : 'bg-[#F1F5F9]'
                      }`}
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <img
                            src={rev.productImage}
                            alt={rev.product}
                            className="h-9 w-9 shrink-0 rounded-none border border-[#E2E8F0] bg-white object-contain p-0.5"
                          />
                          <span className="max-w-[140px] truncate font-bold text-slate-900">
                            {rev.product}
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <p className="font-bold text-slate-900">{rev.customer}</p>
                        <p className="text-[10px] text-[#64748B]">{rev.email}</p>
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((n) => (
                            <Star
                              key={n}
                              className={`h-3.5 w-3.5 ${
                                n <= rev.rating
                                  ? 'fill-[#F59E0B] text-[#F59E0B]'
                                  : 'fill-[#E2E8F0] text-[#CBD5E1]'
                              }`}
                            />
                          ))}
                        </div>
                      </td>
                      <td className="max-w-[200px] truncate px-3 py-3 text-[#334155]">
                        {rev.comment}
                      </td>
                      <td className="px-3 py-3 text-[11px] text-[#64748B]">{rev.date}</td>
                      <td className="px-3 py-3">
                        <span
                          className={`inline-flex rounded-none px-2.5 py-0.5 text-[10.5px] font-bold ${statusBadge[rev.status]}`}
                        >
                          {rev.status}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <div className="border-t border-[#E2E8F0] px-4 py-3 text-xs text-[#64748B]">
            Showing <strong className="text-slate-900">{filtered.length}</strong> of{' '}
            <strong className="text-slate-900">{reviews.length}</strong> reviews
          </div>
        </section>

        {/* Right: Review Details Inspector */}
        {selected && (
          <aside className="h-fit overflow-hidden rounded-none border border-[#CBD5E1] bg-white">
            <div className="flex items-center gap-2 bg-slate-800 px-4 py-3 text-sm font-bold text-white">
              <Star className="h-4 w-4 fill-white" />
              <span>Review Details</span>
            </div>
            <div className="space-y-3 p-4 text-xs">
              <div className="flex items-center gap-3 border-b border-[#E2E8F0] pb-3">
                <img
                  src={selected.productImage}
                  alt={selected.product}
                  className="h-12 w-12 rounded-none border border-[#E2E8F0] bg-[#F8FAFC] object-contain p-1"
                />
                <div>
                  <p className="font-bold text-slate-900">{selected.product}</p>
                  <p className="font-extrabold text-indigo-600">
                    {formatNaira(selected.productPrice)}
                  </p>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">{selected.customer}</span>
                  <span className="rounded-none bg-[#DBEAFE] px-1.5 py-0.5 text-[9.5px] font-bold text-[#1D4ED8]">
                    Verified Buyer
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      className={`h-3.5 w-3.5 ${
                        n <= selected.rating
                          ? 'fill-[#F59E0B] text-[#F59E0B]'
                          : 'fill-[#E2E8F0] text-[#CBD5E1]'
                      }`}
                    />
                  ))}
                  <span className="ml-1 font-bold text-slate-900">{selected.rating}.0</span>
                </div>
              </div>

              <p className="rounded-none border border-[#E2E8F0] bg-[#F8FAFC] p-3 leading-relaxed text-[#334155]">
                &ldquo;{selected.comment}&rdquo;
              </p>

              <div className="space-y-1 text-[11px] text-[#64748B]">
                <p className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" />
                  {selected.date}
                </p>
                <p>Order {selected.orderRef}</p>
              </div>

              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={() => updateStatus(selected.id, 'Approved')}
                  className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-none bg-indigo-600 font-bold text-white hover:bg-indigo-700"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Approve Review</span>
                </button>
                <button
                  type="button"
                  onClick={() => updateStatus(selected.id, 'Flagged')}
                  className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-none border border-[#CBD5E1] font-semibold text-[#334155] hover:border-[#D97706] hover:text-[#B45309]"
                >
                  <Flag className="h-3.5 w-3.5" />
                  <span>Flag Review</span>
                </button>
                <button
                  type="button"
                  onClick={() => removeReview(selected.id)}
                  className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-none border border-[#FECACA] font-semibold text-[#DC2626] hover:bg-[#FEF2F2]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Remove Review</span>
                </button>
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  )
}
