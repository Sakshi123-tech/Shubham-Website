import React, { useEffect, useState } from 'react'
import { Star, Trash2 } from 'lucide-react'
import { useAdmin } from '../context/AdminContext'

export default function ReviewsPage() {
  const { reviews, fetchReviews, deleteReview } = useAdmin()
  const [ratingFilter, setRatingFilter] = useState('all')

  useEffect(() => {
    fetchReviews().catch(() => {})
  }, [fetchReviews])

  const filtered = reviews.filter((r) => {
    if (ratingFilter === 'all') return true
    return r.rating === Number(ratingFilter)
  })

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
      : '0.0'

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#5A5751]">
            Customer Feedback
          </p>
          <h1 className="font-display text-3xl font-semibold mt-1">
            Ratings & Reviews ({reviews.length})
          </h1>
        </div>
        <div className="bg-white border border-[#E5E0D8] rounded-full px-4 py-2 text-xs flex items-center gap-2">
          <Star className="w-4 h-4 fill-[#3A462B] text-[#3A462B]" />
          <span>
            Store Average: <strong>{avgRating} / 5.0</strong>
          </span>
        </div>
      </div>

      <div className="bg-white border border-[#E5E0D8] rounded-2xl p-4 flex flex-wrap gap-2">
        {['all', '5', '4', '3', '2', '1'].map((val) => (
          <button
            key={val}
            onClick={() => setRatingFilter(val)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium border cursor-pointer transition-colors ${
              ratingFilter === val
                ? 'bg-[#3A462B] text-white border-[#3A462B]'
                : 'bg-[#FAF8F5] border-[#E5E0D8] text-[#44423D]'
            }`}
          >
            {val === 'all' ? 'All Ratings' : `${val} Stars`}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map((rev) => (
          <div
            key={rev.id}
            className="bg-white border border-[#E5E0D8] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
          >
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold">{rev.userName}</span>
                <span className="text-xs text-[#6E6A63]">on</span>
                <span className="text-xs font-medium bg-[#F3EFEA] border border-[#E5E0D8] px-2.5 py-0.5 rounded-full">
                  {rev.productName}
                </span>
                {rev.orderNumber && (
                  <span className="text-[11px] font-mono bg-[#FAF8F5] border border-[#E5E0D8] text-[#3A462B] px-2 py-0.5 rounded-full">
                    Order #{rev.orderNumber}
                  </span>
                )}
                <span className="text-xs text-[#7A756D]">{rev.date}</span>
              </div>

              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`w-3.5 h-3.5 ${
                      s <= rev.rating ? 'fill-[#3A462B] text-[#3A462B]' : 'text-[#D4CFC6]'
                    }`}
                  />
                ))}
              </div>

              <p className="text-sm text-[#44423D] pt-1">{rev.comment}</p>
            </div>

            <button
              onClick={() => deleteReview(rev.id)}
              className="border border-[#E5E0D8] rounded-full p-2 hover:border-[#991B1B] hover:text-[#991B1B] self-start cursor-pointer"
              title="Remove feedback"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
