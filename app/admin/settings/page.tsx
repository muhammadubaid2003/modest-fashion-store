import { getAdminSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { getSettingsMap } from '@/actions/settingsActions';
import SettingsForm from '@/components/admin/SettingsForm';

export default async function AdminSettingsPage() {
  const session = await getAdminSession();
  if (!session) redirect('/admin/login');

  const settings = await getSettingsMap();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-serif text-stone-900">Admin Store Settings</h1>
        <p className="text-sm text-stone-500">Configure WhatsApp contact number, free shipping threshold, and store banners without touching code</p>
      </div>

      <SettingsForm initialSettings={settings} />
    </div>
  );
}
