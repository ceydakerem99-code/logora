'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { resolveWebPostAuthRoute } from '@/lib/auth';

export default function AuthCallbackPage() {
  const router = useRouter();

  useEffect(() => {
    (async () => {
      const hash = window.location.hash.substring(1);
      const params = new URLSearchParams(hash);
      const accessToken = params.get('access_token');
      const refreshToken = params.get('refresh_token');

      if (accessToken && refreshToken) {
        await supabase.auth.setSession({
          access_token: accessToken,
          refresh_token: refreshToken,
        });
      } else {
        const search = new URLSearchParams(window.location.search);
        const code = search.get('code');
        if (code) {
          await supabase.auth.exchangeCodeForSession(code);
        }
      }

      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        const route = await resolveWebPostAuthRoute(session.user.id);
        router.replace(route);
      } else {
        router.replace('/');
      }
    })();
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900">
      <p className="text-slate-300">Giriş tamamlanıyor...</p>
    </div>
  );
}
