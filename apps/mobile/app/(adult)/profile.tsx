import { useEffect } from 'react';
import { View, ScrollView, SafeAreaView, Pressable, Switch, Share, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../stores/authStore';
import { signOutAndNavigate } from '../../lib/authSession';
import { useAdultStore } from '../../stores/adultStore';
import {
  AdultCard, useAdultTheme, AdultScreenHeader, AdultText, AdultStreakDisplay,
} from '../../components/adult';
import { SP, RADIUS, MIN_TOUCH } from '../../lib/adult/theme';
import { buildTherapistReport } from '../../lib/adult/exportReport';

type MenuSection = { title: string; items: MenuItem[] };
type MenuItem = {
  id: string;
  label: string;
  subtitle?: string;
  icon: keyof typeof Ionicons.glyphMap;
  route?: string;
  action?: 'export';
};

const SECTIONS: MenuSection[] = [
  {
    title: 'HESAP',
    items: [
      { id: 'account', label: 'Hesap & Güvenlik', subtitle: 'Şifre değiştir', icon: 'shield-checkmark-outline', route: '/(adult)/account' },
    ],
  },
  {
    title: 'VERİ & RAPORLAR',
    items: [
      { id: 'export', label: 'Terapist Raporu', subtitle: 'PDF metin dışa aktar', icon: 'document-text-outline', action: 'export' },
      { id: 'voice', label: 'Ses Geçmişi', subtitle: 'Kayıtlar & karşılaştırma', icon: 'mic-outline', route: '/(adult)/voice-history' },
    ],
  },
  {
    title: 'TERCİHLER',
    items: [
      { id: 'challenges', label: 'Meydan Okumalar', subtitle: 'Hedefler & ödüller', icon: 'flag-outline', route: '/(adult)/challenges' },
    ],
  },
];

export default function AdultProfileScreen() {
  const router = useRouter();
  const theme = useAdultTheme();
  const { profile: authProfile } = useAuthStore();
  const { profile, stats, sessions, achievements, load, setTheme } = useAdultStore();

  useEffect(() => { load(); }, []);

  const handleExport = async () => {
    const report = buildTherapistReport({
      userName: authProfile?.full_name ?? 'Kullanıcı',
      stats,
      sessions,
      achievements,
    });
    try {
      await Share.share({ message: report, title: 'Logora Terapist Raporu' });
    } catch {
      Alert.alert('Hata', 'Rapor paylaşılamadı.');
    }
  };

  const handleItem = (item: MenuItem) => {
    if (item.action === 'export') handleExport();
    else if (item.route) router.push(item.route as any);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <AdultScreenHeader title="Profil" subtitle="Hesap ve tercihler" />

      <ScrollView contentContainerStyle={{ padding: SP.md, paddingBottom: SP.xxl }} showsVerticalScrollIndicator={false}>
        <View style={{ alignItems: 'center', marginBottom: SP.lg }}>
          <View style={{
            width: 88, height: 88, borderRadius: 44,
            backgroundColor: theme.primaryMuted,
            alignItems: 'center', justifyContent: 'center',
            marginBottom: SP.md,
            borderWidth: 2,
            borderColor: theme.primary + '33',
          }}>
            <AdultText variant="h1" color="primary">{authProfile?.full_name?.[0]?.toUpperCase() ?? '?'}</AdultText>
          </View>
          <AdultText variant="h2">{authProfile?.full_name}</AdultText>
          <AdultText variant="caption" color="muted" style={{ marginTop: SP.xs }}>{authProfile?.email}</AdultText>
          <View style={{ marginTop: SP.md }}>
            <AdultStreakDisplay days={stats.currentStreak} compact />
          </View>
        </View>

        <AdultCard elevated style={{ marginBottom: SP.lg }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: MIN_TOUCH }}>
            <View style={{ flex: 1 }}>
              <AdultText variant="bodyMedium">Karanlık Mod</AdultText>
              <AdultText variant="caption" color="muted">Göz yorgunluğunu azaltın</AdultText>
            </View>
            <Switch
              value={profile.theme === 'dark'}
              onValueChange={(v) => setTheme(v ? 'dark' : 'light')}
              trackColor={{ false: theme.border, true: theme.primary }}
            />
          </View>
        </AdultCard>

        {SECTIONS.map((section) => (
          <View key={section.title} style={{ marginBottom: SP.lg }}>
            <AdultText variant="label" color="muted" style={{ marginBottom: SP.sm }}>{section.title}</AdultText>
            {section.items.map((item) => (
              <AdultCard key={item.id} onPress={() => handleItem(item)} style={{ marginBottom: SP.sm }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: MIN_TOUCH - 8 }}>
                  <View style={{
                    width: 44, height: 44, borderRadius: RADIUS.md,
                    backgroundColor: theme.primaryMuted,
                    alignItems: 'center', justifyContent: 'center', marginRight: SP.md,
                  }}>
                    <Ionicons name={item.icon} size={22} color={theme.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <AdultText variant="bodyMedium">{item.label}</AdultText>
                    {item.subtitle && <AdultText variant="caption" color="muted">{item.subtitle}</AdultText>}
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={theme.textMuted} />
                </View>
              </AdultCard>
            ))}
          </View>
        ))}

        <Pressable
          onPress={() => signOutAndNavigate(router)}
          style={{
            minHeight: MIN_TOUCH,
            padding: SP.md,
            alignItems: 'center',
            justifyContent: 'center',
            marginTop: SP.sm,
          }}
        >
          <AdultText variant="bodyMedium" color="danger">Çıkış Yap</AdultText>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
