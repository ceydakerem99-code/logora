'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { fetchDashboardStats } from '@/lib/therapist';
import {
  Users, BarChart3, FileText, MessageSquare, Settings,
  ClipboardList, Bell, LogOut, Home, BookOpen, Calendar,
  AlertTriangle, Mic, Layers, HeartHandshake,
} from 'lucide-react';

const navItems = [
  { href: '/dashboard', label: 'Ana Sayfa', icon: Home },
  { href: '/dashboard/patients', label: 'Danışanlar', icon: Users },
  { href: '/dashboard/plans', label: 'Terapi Planları', icon: Layers },
  { href: '/dashboard/exercises', label: 'Egzersiz Kütüphanesi', icon: BookOpen },
  { href: '/dashboard/voice-analysis', label: 'Ses Analizi', icon: Mic },
  { href: '/dashboard/schedule', label: 'Takvim', icon: Calendar },
  { href: '/dashboard/assignments', label: 'Atamalar', icon: ClipboardList },
  { href: '/dashboard/reports', label: 'Raporlar', icon: FileText },
  { href: '/dashboard/analytics', label: 'Analitik', icon: BarChart3 },
  { href: '/dashboard/alerts', label: 'Uyarılar', icon: AlertTriangle },
  { href: '/dashboard/messages', label: 'İletişim', icon: MessageSquare },
  { href: '/dashboard/community', label: 'Topluluk', icon: HeartHandshake },
  { href: '/dashboard/settings', label: 'Ayarlar', icon: Settings },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [profile, setProfile] = useState<{ full_name?: string; email?: string } | null>(null);
  const [alertCount, setAlertCount] = useState(0);

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push('/');
        return;
      }
      const { data } = await supabase
        .from('profiles')
        .select('full_name, email, role')
        .eq('id', session.user.id)
        .single();

      if (data?.role === 'admin') {
        router.push('/admin');
        return;
      }
      if (data?.role && data.role !== 'therapist') {
        router.push('/');
        return;
      }

      setProfile(data);

      if (pathname !== '/dashboard/onboarding') {
        const stats = await fetchDashboardStats(session.user.id);
        setAlertCount(stats.alertCount);
      }
    };
    checkAuth();
  }, [pathname, router]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push('/');
  };

  const isOnboarding = pathname === '/dashboard/onboarding';

  if (isOnboarding) {
    return <main className="min-h-screen bg-gray-50">{children}</main>;
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <aside className="w-64 bg-white border-r border-gray-100 flex flex-col shrink-0">
        <div className="p-6 border-b border-gray-100">
          <h1 className="text-2xl font-bold text-primary tracking-wide">LOGORA</h1>
          <p className="text-[10px] text-gray-400 mt-1 uppercase tracking-widest font-semibold">Klinik Yönetim Sistemi</p>
        </div>

        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          {navItems.map(({ href, label, icon: Icon }) => {
            const isActive = pathname === href || (href !== '/dashboard' && pathname.startsWith(href));
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-primary-50 text-primary'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <Icon size={17} />
                {label}
                {href === '/dashboard/alerts' && alertCount > 0 && (
                  <span className="ml-auto bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                    {alertCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-gray-100">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-full bg-primary-100 flex items-center justify-center">
              <span className="text-primary font-bold text-sm">{profile?.full_name?.[0] || 'T'}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{profile?.full_name}</p>
              <p className="text-[11px] text-gray-400 truncate">{profile?.email}</p>
            </div>
          </div>
          <button
            onClick={handleSignOut}
            className="flex items-center gap-2 text-sm text-gray-500 hover:text-red-500 transition-colors w-full px-1"
          >
            <LogOut size={15} />
            Çıkış Yap
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">
        <header className="bg-white border-b border-gray-100 px-8 py-4 flex items-center justify-between sticky top-0 z-10">
          <h2 className="text-lg font-bold text-gray-900">
            {navItems.find(i => pathname === i.href || (i.href !== '/dashboard' && pathname.startsWith(i.href)))?.label || 'Ana Sayfa'}
          </h2>
          <Link
            href="/dashboard/alerts"
            className="relative p-2 text-gray-400 hover:text-gray-600 transition-colors rounded-lg hover:bg-gray-50"
          >
            <Bell size={20} />
            {alertCount > 0 && (
              <span className="absolute top-1 right-1 min-w-[8px] h-2 bg-red-500 rounded-full px-0.5" />
            )}
          </Link>
        </header>

        <div className="p-8">{children}</div>
      </main>
    </div>
  );
}
