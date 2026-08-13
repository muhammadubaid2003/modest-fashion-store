'use client';

import { useState } from 'react';
import { createStaffMemberAction, toggleStaffStatusAction } from '@/actions/staffActions';
import { UserPlus, Shield, UserCheck, UserX } from 'lucide-react';

interface StaffManagerProps {
  staffMembers: any[];
}

export default function StaffManager({ staffMembers }: StaffManagerProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('ORDER_MANAGER');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const res = await createStaffMemberAction(name, email, password, role);
    setLoading(false);

    if (res?.success) {
      setName('');
      setEmail('');
      setPassword('');
      alert('Staff member invited successfully!');
    } else {
      setError(res?.error || 'Failed to create staff');
    }
  }

  async function handleToggleStatus(id: string) {
    const res = await toggleStaffStatusAction(id);
    if (!res?.success) alert(res?.error || 'Failed to update status');
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Create Staff Form (1 Col) */}
      <form onSubmit={handleCreate} className="bg-white p-6 rounded-lg border border-stone-200 shadow-sm space-y-4">
        <h3 className="font-serif font-bold text-stone-900 text-lg border-b border-stone-100 pb-3 flex items-center gap-2">
          <UserPlus className="w-5 h-5 text-stone-700" />
          <span>Invite / Add Staff Member</span>
        </h3>

        {error && <div className="p-3 bg-red-50 text-red-700 text-xs rounded">{error}</div>}

        <div>
          <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">Full Name *</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Tariq Mehmood"
            className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded text-xs text-stone-900"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">Email Address *</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="tariq@hayah.pk"
            className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded text-xs text-stone-900"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">Temporary Password *</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••••••"
            className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded text-xs text-stone-900"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">Assigned Staff Role *</label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded text-xs font-bold text-stone-900"
          >
            <option value="SUPER_ADMIN">SUPER_ADMIN (Full Store Ownership)</option>
            <option value="STORE_MANAGER">STORE_MANAGER (Daily Operations)</option>
            <option value="ORDER_MANAGER">ORDER_MANAGER (Orders & Couriers)</option>
            <option value="PRODUCT_MANAGER">PRODUCT_MANAGER (Catalog & Prices)</option>
            <option value="INVENTORY_MANAGER">INVENTORY_MANAGER (Stock Levels)</option>
            <option value="CUSTOMER_SUPPORT">CUSTOMER_SUPPORT (Customers & Returns)</option>
            <option value="MARKETING_MANAGER">MARKETING_MANAGER (Discounts & Reviews)</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 bg-stone-900 text-amber-100 font-semibold text-xs uppercase tracking-wider rounded hover:bg-stone-800 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
        >
          <UserPlus className="w-4 h-4" />
          <span>{loading ? 'Adding Staff...' : 'Add Staff Member'}</span>
        </button>
      </form>

      {/* Staff List Table (2 Cols) */}
      <div className="lg:col-span-2 bg-white rounded-lg border border-stone-200 shadow-sm overflow-hidden p-6 space-y-4">
        <h3 className="font-serif font-bold text-stone-900 text-lg border-b border-stone-100 pb-3 flex items-center gap-2">
          <Shield className="w-5 h-5 text-stone-700" />
          <span>Active & Invited Staff Accounts ({staffMembers.length})</span>
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-stone-50 border-b border-stone-200 text-stone-500 font-semibold uppercase">
                <th className="py-2.5 px-3">Staff Name</th>
                <th className="py-2.5 px-3">Role</th>
                <th className="py-2.5 px-3">Last Login</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-stone-800">
              {staffMembers.map((s) => (
                <tr key={s.id} className="hover:bg-stone-50">
                  <td className="py-3 px-3">
                    <p className="font-bold text-stone-900">{s.name}</p>
                    <p className="text-stone-500">{s.email}</p>
                  </td>
                  <td className="py-3 px-3">
                    <span className="font-bold font-mono text-stone-900">{s.role}</span>
                  </td>
                  <td className="py-3 px-3 text-stone-500">
                    {s.lastLoginAt ? new Date(s.lastLoginAt).toLocaleString() : 'Never'}
                  </td>
                  <td className="py-3 px-3">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        s.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {s.status}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right">
                    <button
                      onClick={() => handleToggleStatus(s.id)}
                      className="px-2.5 py-1 bg-stone-100 hover:bg-stone-200 text-stone-800 font-semibold rounded"
                    >
                      {s.status === 'ACTIVE' ? 'Disable' : 'Reactivate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
