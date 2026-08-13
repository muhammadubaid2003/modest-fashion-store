'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { adminLoginAction } from '@/actions/authActions';
import { Lock, Mail, AlertCircle } from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const res = await adminLoginAction(formData);

    if (res?.success) {
      router.push('/admin');
      router.refresh();
    } else {
      setError(res?.error || 'Login failed');
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-stone-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-stone-800 border border-stone-700 rounded-lg shadow-xl p-8 text-stone-100">
        <div className="text-center mb-8">
          <h1 className="font-serif text-3xl font-bold tracking-wider text-amber-100 mb-2">HAYAH</h1>
          <p className="text-xs uppercase tracking-widest text-stone-400">Admin Control Panel</p>
        </div>

        {error && (
          <div className="mb-6 p-3 bg-red-950/60 border border-red-800 text-red-200 text-sm rounded flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-stone-300 mb-1">
              Admin Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-stone-500" />
              <input
                type="email"
                name="email"
                required
                defaultValue="admin@hayah.pk"
                placeholder="admin@hayah.pk"
                className="w-full pl-9 pr-4 py-2.5 bg-stone-900 border border-stone-700 rounded text-sm text-stone-100 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-stone-300 mb-1">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-stone-500" />
              <input
                type="password"
                name="password"
                required
                defaultValue="AdminPassword123!"
                placeholder="••••••••••••"
                className="w-full pl-9 pr-4 py-2.5 bg-stone-900 border border-stone-700 rounded text-sm text-stone-100 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-amber-600 hover:bg-amber-500 text-stone-900 font-semibold rounded text-sm uppercase tracking-wider transition-colors disabled:opacity-50"
          >
            {loading ? 'Authenticating...' : 'Sign In To Dashboard'}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-stone-700 text-center text-xs text-stone-400">
          <p className="font-semibold text-stone-300 mb-1">Development Admin Credentials:</p>
          <p>Email: <code className="text-amber-200">admin@hayah.pk</code></p>
          <p>Password: <code className="text-amber-200">AdminPassword123!</code></p>
        </div>
      </div>
    </div>
  );
}
