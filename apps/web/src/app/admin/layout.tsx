'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import {
  LayoutDashboard, Users, Stethoscope, BookOpen, Gift, Coins,
  MessageSquare, BarChart3, Mic, CreditCard, Bell, Shield,
  UserCog, Activity, FileText, LogOut, Sparkles,
} from 'lucide-react';

const navItems = [
  { href: '/admin', label: 'Genel Bakış', icon: LayoutDashboard },
  { href: '/admin/users', label: 'Kullanıcılar', icon: Users },
  { href: '/admin/therapists', label: 'Terapist Doğrulama', icon: Stethoscope },
  { href: '/admin/exercises', label: 'Egzersizler & AI', icon: BookOpen },
  { href: '/admin/sponsors', label: 'Sponsorlar', icon: Gift },
  { href: '/admin/rewards', label: 'Ödül Ekonomisi', icon: Coins },
  { href: '/admin/community', label: 'Topluluk', icon: MessageSquare },
  { href: '/admin/safety', label: 'İçerik Güvenliği', icon: Shield },
  { href: '/admin/analytics', label: 'Global Analitik', icon: BarChart3 },
  { href: '/admin/reports', label: 'Raporlar', icon: FileText },
  { href: '/admin/voice-storage', label: 'Ses Depolama', icon: Mic },
  { href: '/admin/subscriptions', label: 'Abonelikler', icon: CreditCard },
  { href: '/admin/revenue', label: 'Gelir Analitiği', icon: BarChart3 },
  { href: '/admin/notifications', label: 'Duyurular', icon: Bell },
  { href: '/admin/roles', label: 'Rol Yönetimi', icon: UserCog },
  { href: '/admin/system', label: 'Sistem Sağlığı', icon: Activity },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [profile, setProfile] = useState<{ full_name?: string; email?: string } | null>(null);
  const [pendingFlags, setPendingFlags] = useState(0);

  useEffect(() => {
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { router.push('/'); return; }

      const { data } = await supabase.from('profiles').select('full_name, email, role').eq('id', session.user.id).single();
      if (data?.role !== 'admin') { router.push('/dashboard'); return; }
      setProfile(data);

      const { count } = await supabase.from('content_flags').select('id', { count: 'exact', head: true }).eq('status', 'pending');
      setPendingFlags(count ?? 0);
    })();
  }, [router, pathname]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push('/');
  };

  return (
    <div className="flex h-screen bg-slate-100">
      <aside className="w-60 bg-slate-900 text-white flex flex-col shrink-0">
        <div className="p-5 border-b border-slate-800">
          <h1 className="text-lg font-bold tracking-wide flex items-center gap-2">
            <Sparkles size={18} className="text-indigo-400" />
            LOGORA
          </h1>
          <p className="text-[10px] text-slate-400 mt-1 uppercase tracking-widest font-semibold">Admin Control Center</p>
        </div>

        <nav className="flex-1 p-2 space-y-0.5 overflow-y-auto">
          {navItems.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || (href !== '/admin' && pathname.startsWith(href));
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  active ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon size={16} />
                {label}
                {href === '/admin/safety' && pendingFlags > 0 && (
                  <span className="ml-auto bg-red-500 text-white text-[10px] font-bold px-1.5 rounded-full">{pendingFlags}</span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-xs font-bold">
              {profile?.full_name?.[0] ?? 'A'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium truncate">{profile?.full_name}</p>
              <p className="text-[10px] text-slate-500 truncate">{profile?.email}</p>
            </div>
          </div>
          <button onClick={handleSignOut} className="flex items-center gap-2 text-xs text-slate-400 hover:text-red-400 w-full">
            <LogOut size={14} /> Çıkış
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">
        <header className="bg-white border-b border-slate-200 px-8 py-4 sticky top-0 z-10">
          <h2 className="text-base font-bold text-slate-900">
            {navItems.find((i) => pathname === i.href || (i.href !== '/admin' && pathname.startsWith(i.href)))?.label ?? 'Admin'}
          </h2>
        </header>
        <div className="p-8">{children}</div>
      </main>
    </div>
  );
}
