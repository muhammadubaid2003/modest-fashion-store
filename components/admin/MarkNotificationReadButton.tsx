'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check } from 'lucide-react';

export default function MarkNotificationReadButton({ notificationId }: { notificationId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleMarkRead() {
    setLoading(true);
    await fetch(`/api/admin/notifications/${notificationId}/read`, { method: 'POST' });
    setLoading(false);
    router.refresh();
  }

  return (
    <button
      onClick={handleMarkRead}
      disabled={loading}
      className="p-1.5 bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs rounded transition-colors"
      title="Mark as Read"
    >
      <Check className="w-3.5 h-3.5" />
    </button>
  );
}
