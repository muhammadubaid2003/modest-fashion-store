'use client';

import { useState } from 'react';
import { Star, CheckCircle2, AlertCircle, MessageSquare, Crown } from 'lucide-react';
import { submitReviewAction } from '@/actions/reviewActions';

interface ProductReviewsSectionProps {
  productId: string;
  reviews: any[];
}

export default function ProductReviewsSection({ productId, reviews }: ProductReviewsSectionProps) {
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [email, setEmail] = useState('');

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const approvedReviews = reviews.filter((r) => r.status === 'APPROVED');
  const avgRating =
    approvedReviews.length > 0
      ? (approvedReviews.reduce((sum, r) => sum + r.rating, 0) / approvedReviews.length).toFixed(1)
      : '5.0';

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);

    const res = await submitReviewAction(productId, rating, title, comment, customerName, email);
    setLoading(false);

    if (res?.success) {
      setMessage(res.message || 'Review submitted successfully!');
      setTitle('');
      setComment('');
    } else {
      setError(res?.error || 'Failed to submit review.');
    }
  }

  return (
    <div className="border-t border-[#E5D5AB] pt-12 space-y-8 font-sans">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-[#E5D5AB]/60 pb-4 gap-4">
        <div>
          <h3 className="font-serif font-normal text-2xl sm:text-3xl text-[#0B1713]">Patron Reviews ({approvedReviews.length})</h3>
          <div className="flex items-center gap-2 mt-1">
            <div className="flex text-[#D4AF37]">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star key={s} className="w-4 h-4 fill-[#D4AF37] text-[#D4AF37]" />
              ))}
            </div>
            <span className="font-bold text-xs uppercase tracking-wider text-[#0B1713]">{avgRating} out of 5.0</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-start">
        {/* Submit Review Form */}
        <form onSubmit={handleSubmit} className="bg-[#FAF8F5] p-6 rounded-xs border border-[#E5D5AB] shadow-xs space-y-4">
          <h4 className="font-royal font-bold text-xs text-[#0B1713] uppercase tracking-[0.2em] border-b border-[#E5D5AB] pb-2 flex items-center gap-1.5">
            <Crown className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>Leave a Patron Review</span>
          </h4>

          {message && (
            <div className="p-3 bg-emerald-950 text-[#F4E2B2] text-xs font-bold rounded-xs border border-[#D4AF37]">
              {message}
            </div>
          )}
          {error && (
            <div className="p-3 bg-red-950 text-red-200 text-xs font-bold rounded-xs">
              {error}
            </div>
          )}

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#0B1713] mb-1">Your Rating *</label>
            <div className="flex gap-1 text-[#D4AF37]">
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  type="button"
                  key={s}
                  onClick={() => setRating(s)}
                  className="p-1 focus:outline-none"
                >
                  <Star className={`w-5 h-5 ${s <= rating ? 'fill-[#D4AF37] text-[#D4AF37]' : 'text-stone-300'}`} />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#0B1713] mb-1">Your Name *</label>
            <input
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="e.g. Lady Ayesha Khan"
              className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E5D5AB] text-xs text-[#0B1713] focus:outline-none focus:border-[#D4AF37] rounded-xs"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#0B1713] mb-1">Email Address *</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. ayesha@domain.pk"
              className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E5D5AB] text-xs text-[#0B1713] focus:outline-none focus:border-[#D4AF37] rounded-xs"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#0B1713] mb-1">Review Headline *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Unmatched chiffon georgette Fabric"
              className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E5D5AB] text-xs text-[#0B1713] focus:outline-none focus:border-[#D4AF37] rounded-xs"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#0B1713] mb-1">Detailed Review *</label>
            <textarea
              required
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your experience with the fabric texture, coverage, and royal packaging..."
              className="w-full px-3 py-2 bg-[#FAF8F5] border border-[#E5D5AB] text-xs text-[#0B1713] focus:outline-none focus:border-[#D4AF37] rounded-xs"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-[#7A1C2E] text-[#F4E2B2] font-bold text-xs uppercase tracking-[0.2em] hover:bg-[#5F1321] transition-all rounded-xs border border-[#D4AF37]/50 disabled:opacity-50"
          >
            {loading ? 'SUBMITTING...' : 'SUBMIT REVIEW ✦'}
          </button>
        </form>

        {/* Existing Approved Reviews List (2 Cols) */}
        <div className="lg:col-span-2 space-y-4">
          {approvedReviews.length === 0 ? (
            <div className="p-8 text-center bg-[#F3ECE2]/50 border border-[#E5D5AB] rounded-xs space-y-2">
              <MessageSquare className="w-8 h-8 text-[#D4AF37] mx-auto" />
              <p className="font-serif font-medium text-sm text-[#0B1713]">Be the first patron to review this piece.</p>
              <p className="text-xs text-[#6B7270] font-light">Share your thoughts on the drape, color, and regal finish.</p>
            </div>
          ) : (
            approvedReviews.map((rev) => (
              <div key={rev.id} className="bg-[#FAF8F5] p-5 rounded-xs border border-[#E5D5AB] shadow-xs space-y-2.5">
                <div className="flex justify-between items-center">
                  <div className="flex text-[#D4AF37] gap-0.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} className={`w-3.5 h-3.5 ${s <= rev.rating ? 'fill-[#D4AF37] text-[#D4AF37]' : 'text-stone-300'}`} />
                    ))}
                  </div>
                  <span className="text-[10px] text-[#6B7270]">
                    {new Date(rev.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                </div>

                <h5 className="font-serif font-medium text-base text-[#0B1713]">{rev.title}</h5>
                <p className="text-xs text-[#6B7270] font-light italic leading-relaxed">"{rev.comment}"</p>

                <div className="pt-2 border-t border-[#E5D5AB] flex justify-between items-center text-[10px]">
                  <span className="font-bold text-[#7A1C2E]">— {rev.customerName}</span>
                  {rev.isVerifiedPurchase && (
                    <span className="text-emerald-800 flex items-center gap-1 font-medium">
                      <CheckCircle2 className="w-3 h-3 text-emerald-700" />
                      Verified Patron
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
