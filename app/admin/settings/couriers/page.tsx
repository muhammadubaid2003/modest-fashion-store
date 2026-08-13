import { getAdminSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import CourierSettingsView from '@/components/admin/CourierSettingsView';

export default async function AdminCourierSettingsPage() {
  const session = await getAdminSession();
  if (!session) redirect('/admin/login');

  return (
    <div className="space-y-6">
      <CourierSettingsView />
    </div>
  );
}
