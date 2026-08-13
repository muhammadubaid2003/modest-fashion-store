import { getAdminSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { Bell, ShoppingBag, AlertTriangle, XCircle, Check } from 'lucide-react';
import MarkNotificationReadButton from '@/components/admin/MarkNotificationReadButton';

export default async function AdminNotificationsPage() {
  const session = await getAdminSession();
  if (!session) redirect('/admin/login');

  const notifications = await prisma.notification.findMany({
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold font-serif text-stone-900">Notification Center</h1>
        <p className="text-sm text-stone-500">Live order notifications, stock warnings, and system logs</p>
      </div>

      <div className="bg-white rounded-lg border border-stone-200 shadow-sm divide-y divide-stone-100">
        {notifications.length === 0 ? (
          <div className="p-8 text-center text-stone-500">No notifications yet.</div>
        ) : (
          notifications.map((n) => {
            let Icon = Bell;
            let iconBg = 'bg-stone-100 text-stone-800';

            if (n.type === 'NEW_ORDER') {
              Icon = ShoppingBag;
              iconBg = 'bg-emerald-100 text-emerald-800';
            } else if (n.type === 'LOW_STOCK') {
              Icon = AlertTriangle;
              iconBg = 'bg-amber-100 text-amber-800';
            } else if (n.type === 'OUT_OF_STOCK') {
              Icon = XCircle;
              iconBg = 'bg-red-100 text-red-800';
            }

            return (
              <div
                key={n.id}
                className={`p-4 flex items-center justify-between gap-4 transition-colors ${
                  !n.isRead ? 'bg-amber-50/50' : 'hover:bg-stone-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full ${iconBg} flex items-center justify-center flex-shrink-0`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-stone-900 text-sm">{n.title}</h4>
                    <p className="text-xs text-stone-600">{n.message}</p>
                    <span className="text-[10px] text-stone-400 font-mono">
                      {new Date(n.createdAt).toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {n.referenceId && n.type === 'NEW_ORDER' && (
                    <Link
                      href={`/admin/orders/${n.referenceId}`}
                      className="px-3 py-1 bg-stone-900 text-amber-100 hover:bg-stone-800 text-xs font-semibold rounded"
                    >
                      View Order
                    </Link>
                  )}
                  {!n.isRead && <MarkNotificationReadButton notificationId={n.id} />}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
