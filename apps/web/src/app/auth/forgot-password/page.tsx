'use client';

import { useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { error: err } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/reset-password`,
      });
      if (err) throw err;
      setSent(true);
    } catch (err: any) {
      setError(err.message ?? 'E-posta gönderilemedi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 to-indigo-950 p-6">
      <div className="w-full max-w-md bg-white/5 border border-white/10 rounded-2xl p-8">
        <h1 className="text-2xl font-bold text-white mb-2">Şifremi Unuttum</h1>
        <p className="text-slate-400 text-sm mb-6">
          {sent ? 'Sıfırlama bağlantısı e-posta adresinize gönderildi.' : 'E-posta adresinize sıfırlama bağlantısı göndereceğiz.'}
        </p>

        {!sent && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ornek@mail.com"
              required
              className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 text-white placeholder-slate-500 outline-none focus:ring-2 focus:ring-indigo-500"
            />
            {error && <div className="text-red-300 text-sm">{error}</div>}
            <button type="submit" disabled={loading} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-xl disabled:opacity-60">
              {loading ? 'Gönderiliyor...' : 'Gönder'}
            </button>
          </form>
        )}

        <Link href="/" className="block text-center text-indigo-300 text-sm mt-6 hover:underline">
          ← Girişe dön
        </Link>
      </div>
    </div>
  );
}
