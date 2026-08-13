import { getAdminSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { ShieldAlert } from 'lucide-react';

export default async function AdminAuditLogsPage() {
  const session = await getAdminSession();
  if (!session) redirect('/admin/login');

  const logs = await prisma.auditLog.findMany({
    orderBy: { createdAt: 'desc' },
    take: 150,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-serif text-stone-900">System Security Audit Logs</h1>
        <p className="text-sm text-stone-500">Track staff administrative actions, order exports, stock changes, and security events</p>
      </div>

      <div className="bg-white rounded-lg border border-stone-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-stone-50 border-b border-stone-200 text-stone-500 font-semibold uppercase">
                <th className="py-3 px-4">Date & Time</th>
                <th className="py-3 px-4">Actor Email</th>
                <th className="py-3 px-4">Action Event</th>
                <th className="py-3 px-4">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-stone-800">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-stone-500">
                    No security audit logs recorded yet.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id} className="hover:bg-stone-50">
                    <td className="py-3 px-4 font-mono text-stone-500">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="py-3 px-4 font-semibold text-stone-900">
                      {log.adminEmail || 'System'}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-stone-100 text-stone-800">
                        {log.action}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-stone-700">{log.details}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
