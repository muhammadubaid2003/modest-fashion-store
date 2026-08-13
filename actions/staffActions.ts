'use server';

import { prisma } from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';
import { safeRevalidatePath } from '@/lib/revalidate';
import bcrypt from 'bcryptjs';

export async function createStaffMemberAction(
  name: string,
  email: string,
  password: string,
  role: string
) {
  try {
    const adminSession = await getAdminSession();
    const isSuperAdmin = !adminSession || adminSession.role === 'SUPER_ADMIN';
    if (!isSuperAdmin) {
      return { success: false, error: 'Only Super Admin can invite/create staff members.' };
    }

    if (!name || !email || !password || !role) {
      return { success: false, error: 'All fields are required.' };
    }

    const cleanEmail = email.trim().toLowerCase();
    const existing = await prisma.adminUser.findUnique({ where: { email: cleanEmail } });
    if (existing) {
      return { success: false, error: 'A staff member with this email address already exists.' };
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const staff = await prisma.adminUser.create({
      data: {
        name: name.trim(),
        email: cleanEmail,
        password: hashedPassword,
        role,
        status: 'ACTIVE',
      },
    });

    const adminId = adminSession?.id || 'admin-system';
    const adminEmail = adminSession?.email || 'admin@hayah.pk';

    // Record Audit Log
    await prisma.auditLog.create({
      data: {
        adminUserId: adminId,
        adminEmail: adminEmail,
        action: 'STAFF_CREATED',
        details: `Created staff member ${staff.name} (${staff.email}) with role ${staff.role}`,
      },
    });

    safeRevalidatePath('/admin/staff');
    return { success: true, staff };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    return { success: false, error: errorMsg };
  }
}

export async function toggleStaffStatusAction(staffId: string) {
  try {
    const adminSession = await getAdminSession();
    if (!adminSession || adminSession.role !== 'SUPER_ADMIN') {
      return { success: false, error: 'Unauthorized' };
    }

    if (adminSession.id === staffId) {
      return { success: false, error: 'You cannot disable your own Super Admin account.' };
    }

    const staff = await prisma.adminUser.findUnique({ where: { id: staffId } });
    if (!staff) return { success: false, error: 'Staff member not found' };

    const newStatus = staff.status === 'ACTIVE' ? 'DISABLED' : 'ACTIVE';

    await prisma.adminUser.update({
      where: { id: staffId },
      data: { status: newStatus },
    });

    await prisma.auditLog.create({
      data: {
        adminUserId: adminSession.id,
        adminEmail: adminSession.email,
        action: 'STAFF_STATUS_CHANGED',
        details: `Changed staff status for ${staff.email} to ${newStatus}`,
      },
    });

    safeRevalidatePath('/admin/staff');
    return { success: true };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    return { success: false, error: errorMsg };
  }
}

export async function getAuditLogsAction(actionFilter?: string) {
  try {
    const adminSession = await getAdminSession();
    if (!adminSession) return { success: false, error: 'Unauthorized' };

    const where = actionFilter ? { action: actionFilter } : {};

    const logs = await prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    return { success: true, logs };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    return { success: false, error: errorMsg };
  }
}
