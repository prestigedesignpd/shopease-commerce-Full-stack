import { useState } from 'react'
import { CheckCircle2, Star, ThumbsUp } from 'lucide-react'
import { toast } from 'sonner'
import { mockReviews } from '../../data/mock/reviews.mock'
import { formatCompactCount } from '../../utils/currency'

const reviewDistribution = [
  { star: 5, percent: 78 },
  { star: 4, percent: 14 },
  { star: 3, percent: 5 },
  { star: 2, percent: 2 },
  { star: 1, percent: 1 },
] as const

interface CustomerReviewsSectionProps {
  rating: number
  reviewCount: number
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
}

function formatReviewDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function CustomerReviewsSection({
  rating,
  reviewCount,
}: CustomerReviewsSectionProps) {
  const [helpfulIds, setHelpfulIds] = useState<string[]>([])

  const toggleHelpful = (reviewId: string) => {
    setHelpfulIds((prev) =>
      prev.includes(reviewId) ? prev.filter((id) => id !== reviewId) : [...prev, reviewId]
    )
  }

  return (
    <section
      aria-label="Customer Reviews"
      className="mt-7 overflow-hidden rounded-2xl border border-[#EAECF0] bg-white p-5 sm:p-6"
    >
      {/* Section Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#F3F4F6] pb-4">
        <div>
          <h2 className="text-lg font-extrabold text-[#1F242D] sm:text-xl">
            Customer Reviews
          </h2>
          <p className="mt-0.5 text-xs text-[#6B7280]">
            Development preview — {mockReviews.length} sample buyer reviews shown below
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            toast.info('Review submission will connect to the backend API.')
          }
          className="inline-flex h-9 shrink-0 items-center justify-center rounded-lg border border-[#FF6B1A] px-4 text-xs font-bold text-[#FF6B1A] transition-colors hover:bg-[#FFF4EC]"
        >
          Write a Review
        </button>
      </div>

      {/* Rating Summary + Distribution Bars */}
      <div className="mb-6 grid grid-cols-1 gap-6 rounded-xl bg-[#F9FAFB] p-4 sm:grid-cols-[200px_1fr] sm:items-center sm:p-5">
        <div className="text-center sm:border-r sm:border-[#E5E7EB] sm:pr-6 sm:text-left">
          <p className="text-4xl font-extrabold text-[#1F242D]">
            {rating}
            <span className="text-lg font-semibold text-[#6B7280]"> / 5</span>
          </p>
          <div className="mt-1.5 flex items-center justify-center gap-0.5 sm:justify-start">
            {[1, 2, 3, 4, 5].map((n) => (
              <Star
                key={n}
                className={`h-4 w-4 ${
                  n <= Math.round(rating)
                    ? 'fill-[#F59E0B] text-[#F59E0B]'
                    : 'fill-[#E5E7EB] text-[#D1D5DB]'
                }`}
              />
            ))}
          </div>
          <p className="mt-1.5 text-xs font-medium text-[#6B7280]">
            Based on {formatCompactCount(reviewCount)} sample reviews
          </p>
        </div>

        <div className="space-y-2">
          {reviewDistribution.map((row) => (
            <div key={row.star} className="flex items-center gap-3 text-xs">
              <span className="w-7 text-right font-semibold text-[#374151]">
                {row.star}★
              </span>
              <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#E5E7EB]">
                <div
                  className="h-full rounded-full bg-[#FF6B1A]"
                  style={{ width: `${row.percent}%` }}
                />
              </div>
              <span className="w-9 font-medium text-[#6B7280]">{row.percent}%</span>
            </div>
          ))}
        </div>
      </div>

      {/* Individual Reviews List (7 Sample Buyers) */}
      <div className="divide-y divide-[#F3F4F6]">
        {mockReviews.map((review) => {
          const isHelpful = helpfulIds.includes(review.id)
          const helpfulCount = review.helpfulCount + (isHelpful ? 1 : 0)

          return (
            <article key={review.id} className="py-4 first:pt-0 last:pb-0">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FFF4EC] text-xs font-bold text-[#FF6B1A]">
                    {getInitials(review.customerName)}
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-[#1F242D]">
                        {review.customerName}
                      </span>
                      {review.verifiedPurchase && (
                        <span className="inline-flex items-center gap-1 rounded bg-[#ECFDF5] px-1.5 py-0.5 text-[10px] font-semibold text-[#15803D]">
                          <CheckCircle2 className="h-3 w-3" />
                          Sample Buyer
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#6B7280]">
                      {review.location} · Colour: {review.variant}
                    </p>
                  </div>
                </div>

                <span className="text-[11px] text-[#9CA3AF]">
                  {formatReviewDate(review.createdAt)}
                </span>
              </div>

              <div className="mt-2.5 flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    className={`h-3.5 w-3.5 ${
                      n <= review.rating
                        ? 'fill-[#F59E0B] text-[#F59E0B]'
                        : 'fill-[#E5E7EB] text-[#D1D5DB]'
                    }`}
                  />
                ))}
                <span className="ml-2 text-xs font-bold text-[#1F242D]">
                  {review.title}
                </span>
              </div>

              <p className="mt-1.5 max-w-3xl text-xs leading-relaxed text-[#374151] sm:text-sm">
                {review.comment}
              </p>

              <button
                type="button"
                onClick={() => toggleHelpful(review.id)}
                className={`mt-2.5 inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  isHelpful
                    ? 'border-[#FF6B1A] bg-[#FFF4EC] text-[#FF6B1A]'
                    : 'border-[#E5E7EB] bg-white text-[#6B7280] hover:border-[#D1D5DB] hover:text-[#1F242D]'
                }`}
              >
                <ThumbsUp className="h-3 w-3" />
                <span>Helpful ({helpfulCount})</span>
              </button>
            </article>
          )
        })}
      </div>
    </section>
  )
}
