import { getAdminSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import StaffManager from '@/components/admin/StaffManager';

export default async function AdminStaffPage() {
  const session = await getAdminSession();
  if (!session || session.role !== 'SUPER_ADMIN') redirect('/admin');

  const staffMembers = await prisma.adminUser.findMany({
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-serif text-stone-900">Staff Accounts & Permissions</h1>
        <p className="text-sm text-stone-500">Manage staff roles, invite team members, and toggle system access</p>
      </div>

      <StaffManager staffMembers={staffMembers} />
    </div>
  );
}
