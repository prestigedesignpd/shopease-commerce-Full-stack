import { useMemo, useState, type FormEvent } from 'react'
import { Calendar, CheckCircle2, Clock, Pencil, Star, Trash2, X } from 'lucide-react'
import { toast } from 'sonner'
import { ImageWithFallback } from '../../components/common/ImageWithFallback'
import { mockProducts } from '../../data/mock/products.mock'

type ReviewStatus = 'APPROVED' | 'PENDING'

interface UserReview {
  id: string
  productName: string
  productImage: string
  variant: string
  rating: number
  comment: string
  date: string
  status: ReviewStatus
}

const byId = (id: string) =>
  mockProducts.find((p) => p.id === id) ?? mockProducts[0]

const initialUserReviews: UserReview[] = [
  {
    id: 'ur-1',
    productName: 'Wireless Earbuds Bluetooth 5.3',
    productImage: byId('PRD-001').image,
    variant: 'Color: White',
    rating: 5,
    comment: 'Amazing sound quality! Battery life is excellent. Highly recommended.',
    date: 'Nov 9, 2025',
    status: 'APPROVED',
  },
  {
    id: 'ur-2',
    productName: 'Smart Watch Fitness Tracker',
    productImage: byId('PRD-002').image,
    variant: 'Color: Black',
    rating: 4,
    comment: 'Great watch with many features. Delivery was fast too.',
    date: 'Oct 28, 2025',
    status: 'APPROVED',
  },
  {
    id: 'ur-3',
    productName: 'Countertop Blender Boxed 2L',
    productImage: byId('PRD-005').image,
    variant: 'Color: Black',
    rating: 5,
    comment: 'Works perfectly! Makes meal prep so easy.',
    date: 'Oct 15, 2025',
    status: 'APPROVED',
  },
  {
    id: 'ur-4',
    productName: 'Air Jordan 1 Retro Sneakers',
    productImage: byId('PRD-031').image,
    variant: 'Size: 42',
    rating: 4,
    comment: 'Comfortable and stylish. Good value for money.',
    date: 'Sep 30, 2025',
    status: 'APPROVED',
  },
]

type TabValue = 'ALL' | ReviewStatus

export function MyReviewsPage() {
  const [reviews, setReviews] = useState<UserReview[]>(initialUserReviews)
  const [activeTab, setActiveTab] = useState<TabValue>('ALL')
  const [editingReview, setEditingReview] = useState<UserReview | null>(null)
  const [draftRating, setDraftRating] = useState(5)
  const [draftComment, setDraftComment] = useState('')

  const counts = useMemo(
    () => ({
      ALL: reviews.length,
      PENDING: reviews.filter((r) => r.status === 'PENDING').length,
      APPROVED: reviews.filter((r) => r.status === 'APPROVED').length,
    }),
    [reviews]
  )

  const averageRating = useMemo(() => {
    if (reviews.length === 0) return '0.0'
    return (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
  }, [reviews])

  const filtered = useMemo(() => {
    if (activeTab === 'ALL') return reviews
    return reviews.filter((r) => r.status === activeTab)
  }, [reviews, activeTab])

  const openEdit = (review: UserReview) => {
    setEditingReview(review)
    setDraftRating(review.rating)
    setDraftComment(review.comment)
  }

  const handleSaveEdit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!editingReview) return
    if (!draftComment.trim()) {
      toast.error('Please enter your review text.')
      return
    }
    setReviews((prev) =>
      prev.map((r) =>
        r.id === editingReview.id
          ? { ...r, rating: draftRating, comment: draftComment.trim() }
          : r
      )
    )
    setEditingReview(null)
    toast.success('Review updated (UI preview)')
  }

  const handleDelete = (id: string) => {
    setReviews((prev) => prev.filter((r) => r.id !== id))
    toast.success('Review deleted')
  }

  return (
    <div>
      {/* Compact Header */}
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3 border-b border-[#F1F5F9] pb-3">
        <div className="flex items-baseline gap-2.5">
          <h1 className="text-lg font-semibold tracking-tight text-[#151B26]">
            My Reviews
          </h1>
          <span className="text-xs text-[#6B7280]">({reviews.length})</span>
        </div>

        <div className="inline-flex items-center gap-1.5 text-xs text-[#4B5563]">
          <Star className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]" />
          <span className="font-semibold text-[#151B26]">{averageRating}</span>
          <span>avg rating</span>
        </div>
      </div>

      {/* Sharp Tabs */}
      <div className="no-scrollbar mb-3.5 flex gap-1.5 overflow-x-auto">
        {(
          [
            { value: 'ALL' as const, label: `All (${counts.ALL})`, icon: Star },
            { value: 'PENDING' as const, label: `Pending (${counts.PENDING})`, icon: Clock },
            { value: 'APPROVED' as const, label: `Approved (${counts.APPROVED})`, icon: CheckCircle2 },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon
          const active = activeTab === tab.value
          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => setActiveTab(tab.value)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-sm border px-3 py-1.5 text-[11.5px] font-medium transition-colors ${
                active
                  ? 'border-[#111827] bg-[#111827] text-white'
                  : 'border-[#E5E7EB] bg-white text-[#4B5563] hover:border-[#FF6B1A] hover:text-[#FF6B1A]'
              }`}
            >
              <Icon className="h-3 w-3" />
              <span>{tab.label}</span>
            </button>
          )
        })}
      </div>

      {/* Compact Reviews List */}
      <div className="overflow-hidden rounded-md border border-[#E5E7EB] bg-white">
        {filtered.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-xs font-semibold text-[#1F242D]">No reviews found</p>
            <p className="mt-0.5 text-[11px] text-[#6B7280]">
              Reviews in this category will appear here.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-[#F1F5F9]">
            {filtered.map((review) => (
              <li
                key={review.id}
                className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-sm border border-[#EEF0F4] bg-[#F8FAFC] p-1">
                    <ImageWithFallback
                      src={review.productImage}
                      alt={review.productName}
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="truncate text-xs font-semibold text-[#151B26]">
                        {review.productName}
                      </h2>
                      <span className="text-[10.5px] text-[#9CA3AF]">{review.variant}</span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#4B5563]">{review.comment}</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11px] text-[#6B7280]">
                      <span className="inline-flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Star
                            key={n}
                            className={`h-3 w-3 ${
                              n <= review.rating
                                ? 'fill-[#F59E0B] text-[#F59E0B]'
                                : 'fill-[#E5E7EB] text-[#D1D5DB]'
                            }`}
                          />
                        ))}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {review.date}
                      </span>
                      <span
                        className={`rounded-sm px-1.5 py-0.5 text-[10px] font-medium ${
                          review.status === 'APPROVED'
                            ? 'bg-[#ECFDF5] text-[#047857]'
                            : 'bg-[#FEF3C7] text-[#B45309]'
                        }`}
                      >
                        {review.status === 'APPROVED' ? 'Approved' : 'Pending'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEdit(review)}
                    aria-label="Edit review"
                    className="inline-flex h-7 items-center gap-1 rounded-sm border border-[#E5E7EB] px-2.5 text-[11px] font-medium text-[#374151] hover:border-[#111827] hover:text-[#111827]"
                  >
                    <Pencil className="h-3 w-3" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(review.id)}
                    aria-label="Delete review"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-sm border border-[#E5E7EB] text-[#6B7280] hover:border-[#DC2626] hover:text-[#DC2626]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Edit Review Modal */}
      {editingReview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Edit review"
        >
          <div className="w-full max-w-md rounded-md bg-white p-5 shadow-xl">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#151B26]">Edit Review</h2>
              <button
                type="button"
                onClick={() => setEditingReview(null)}
                aria-label="Close modal"
                className="inline-flex h-7 w-7 items-center justify-center rounded-sm text-[#4B5563] hover:bg-[#F5F6F8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mb-3 text-xs font-medium text-[#6B7280]">
              {editingReview.productName}
            </p>
            <form onSubmit={handleSaveEdit} className="space-y-3">
              <div>
                <p className="mb-1 text-xs font-medium text-[#151B26]">Rating</p>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setDraftRating(star)}
                      aria-label={`Rate ${star} stars`}
                    >
                      <Star
                        className={`h-5 w-5 ${
                          star <= draftRating
                            ? 'fill-[#F59E0B] text-[#F59E0B]'
                            : 'fill-[#E5E7EB] text-[#D1D5DB]'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label htmlFor="edit-review-text" className="mb-1 block text-xs font-medium text-[#151B26]">
                  Review
                </label>
                <textarea
                  id="edit-review-text"
                  rows={4}
                  value={draftComment}
                  onChange={(e) => setDraftComment(e.target.value)}
                  className="w-full rounded-sm border border-[#D1D5DB] p-2.5 text-xs focus:border-[#FF6B1A] focus:outline-none"
                />
              </div>
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setEditingReview(null)}
                  className="h-8.5 flex-1 rounded-sm border border-[#D1D5DB] text-xs font-medium text-[#374151]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-8.5 flex-1 rounded-sm bg-[#FF6B1A] text-xs font-medium text-white hover:bg-[#E85A0D]"
                >
                  Save Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
