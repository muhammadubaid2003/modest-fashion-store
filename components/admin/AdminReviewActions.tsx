'use client';

import { useState } from 'react';
import { updateReviewStatusAction } from '@/actions/reviewActions';
import { Check, X } from 'lucide-react';

interface AdminReviewActionsProps {
  reviewId: string;
  currentStatus: string;
}

export default function AdminReviewActions({ reviewId, currentStatus }: AdminReviewActionsProps) {
  const [loading, setLoading] = useState(false);

  async function handleApprove() {
    setLoading(true);
    await updateReviewStatusAction(reviewId, 'APPROVED');
    setLoading(false);
  }

  async function handleReject() {
    setLoading(true);
    await updateReviewStatusAction(reviewId, 'REJECTED');
    setLoading(false);
  }

  return (
    <div className="flex items-center justify-end gap-2">
      {currentStatus !== 'APPROVED' && (
        <button
          onClick={handleApprove}
          disabled={loading}
          className="px-2.5 py-1 bg-emerald-700 text-white rounded text-xs font-semibold hover:bg-emerald-800 transition-colors flex items-center gap-1"
        >
          <Check className="w-3.5 h-3.5" />
          <span>Approve</span>
        </button>
      )}

      {currentStatus !== 'REJECTED' && (
        <button
          onClick={handleReject}
          disabled={loading}
          className="px-2.5 py-1 bg-red-700 text-white rounded text-xs font-semibold hover:bg-red-800 transition-colors flex items-center gap-1"
        >
          <X className="w-3.5 h-3.5" />
          <span>Reject</span>
        </button>
      )}
    </div>
  );
}
