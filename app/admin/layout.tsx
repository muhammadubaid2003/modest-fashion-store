import { getAdminSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import AdminLayoutWrapper from '@/components/admin/AdminLayoutWrapper';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getAdminSession();

  if (!session) {
    return <>{children}</>;
  }

  const unreadCount = await prisma.notification.count({
    where: { isRead: false },
  });

  return (
    <AdminLayoutWrapper unreadCount={unreadCount} adminName={session.name}>
      {children}
    </AdminLayoutWrapper>
  );
}
