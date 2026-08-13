'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { customerRegisterAction } from '@/actions/customerAuthActions';
import Header from '@/components/store/Header';
import Footer from '@/components/store/Footer';
import Link from 'next/link';
import { AlertCircle } from 'lucide-react';

export default function CustomerRegisterPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const res = await customerRegisterAction(formData);

    if (res?.success) {
      router.push('/account');
      router.refresh();
    } else {
      setError(res?.error || 'Registration failed.');
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FCFBF7] text-[#1A1918]">
      <Header />

      <main className="flex-1 max-w-md mx-auto px-4 py-16 w-full space-y-6">
        <div className="text-center space-y-2">
          <h1 className="font-serif text-3xl font-bold text-[#1A1918]">Create Account</h1>
          <p className="text-xs uppercase tracking-widest text-[#8C8275]">Save your delivery address & track orders</p>
        </div>

        {error && (
          <div className="p-3 bg-red-950/10 border border-red-800 text-red-800 text-xs font-semibold rounded flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-sm border border-[#EFECE6] shadow-sm space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase text-[#1A1918] mb-1">Full Name *</label>
            <input
              type="text"
              name="name"
              required
              placeholder="e.g. Fatima Ahmed"
              className="w-full px-3 py-2.5 bg-[#F7F4EE] border border-[#EFECE6] text-sm text-[#1A1918] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-[#1A1918] mb-1">Email Address *</label>
            <input
              type="email"
              name="email"
              required
              placeholder="fatima@example.com"
              className="w-full px-3 py-2.5 bg-[#F7F4EE] border border-[#EFECE6] text-sm text-[#1A1918] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-[#1A1918] mb-1">Mobile / WhatsApp Number *</label>
            <input
              type="tel"
              name="phone"
              required
              placeholder="03001234567"
              className="w-full px-3 py-2.5 bg-[#F7F4EE] border border-[#EFECE6] text-sm text-[#1A1918] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-[#1A1918] mb-1">Password *</label>
            <input
              type="password"
              name="password"
              required
              placeholder="••••••••••••"
              className="w-full px-3 py-2.5 bg-[#F7F4EE] border border-[#EFECE6] text-sm text-[#1A1918] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-[#1A1918] text-[#FCFBF7] font-semibold text-xs uppercase tracking-widest hover:bg-[#5C5245] transition-colors disabled:opacity-50"
          >
            {loading ? 'Creating Account...' : 'CREATE ACCOUNT'}
          </button>
        </form>

        <div className="text-center text-xs text-[#8C8275]">
          Already have an account?{' '}
          <Link href="/account/login" className="font-bold text-[#1A1918] hover:underline">
            Sign In &rarr;
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
