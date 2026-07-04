import { useCallback, useEffect, useMemo, useState } from 'react';
import { View, StyleSheet, ScrollView, Pressable, Text, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuthStore } from '../../../stores/authStore';
import { useChildStore } from '../../../stores/childStore';
import { useRewardStore } from '../../../stores/rewardStore';
import { useTherapyProgressStore } from '../../../stores/therapyProgressStore';
import { useParentControlStore } from '../../../stores/parentControlStore';
import { useScreenTimeStore } from '../../../stores/screenTimeStore';
import { useParentNotificationStore } from '../../../stores/parentNotificationStore';
import { useKidsProgressStore } from '../../../stores/kidsProgressStore';
import { getAgeGroup } from '../../../lib/kids/ageConfig';
import { fetchPendingClaimsForParent, resolveSponsorClaim } from '../../../lib/billing/sponsors';
import { ParentDashboardBackground } from './ParentDashboardBackground';
import { ParentDashboardHeader } from './ParentDashboardHeader';
import { ParentChildOverviewCard } from './ParentChildOverviewCard';
import { ParentQuickActions } from './ParentQuickActions';
import { ParentTodayStatus } from './ParentTodayStatus';
import {
  ParentRewardControlSection,
  type PendingSponsorClaimView,
} from './ParentRewardControlSection';
import {
  getCurrentWorld,
  countWeeklySessions,
  normalizeScreenTime,
} from './parentDashboardUtils';
import { PARENT } from '../parentTheme';

export function ParentDashboardScreen() {
  const router = useRouter();
  const { profile } = useAuthStore();
  const { children, activeChild, fetchChildren } = useChildStore();
  const { loadForChild: loadRewards, stats } = useRewardStore();
  const { loadForChild: loadTherapy, getReport } = useTherapyProgressStore();
  const { loadForChild: loadParent, getSettings } = useParentControlStore();
  const { loadUsage } = useScreenTimeStore();
  const { unreadCount } = useParentNotificationStore();
  const { completedWorlds, unlockedWorlds } = useKidsProgressStore();

  const [usedMinutes, setUsedMinutes] = useState(0);
  const [pendingClaims, setPendingClaims] = useState<PendingSponsorClaimView[]>([]);
  const [claimsLoading, setClaimsLoading] = useState(false);

  useEffect(() => {
    if (profile?.id) fetchChildren(profile.id);
  }, [profile?.id]);

  const loadClaims = useCallback(async () => {
    if (!profile?.id) return;
    setClaimsLoading(true);
    try {
      const data = await fetchPendingClaimsForParent(profile.id);
      setPendingClaims(
        (data as Array<Record<string, unknown>>).map((row) => ({
          id: String(row.id),
          rewardName: String((row.sponsor_rewards as { reward_name?: string })?.reward_name ?? 'Sponsor ödülü'),
          sponsorName: String((row.sponsor_rewards as { sponsor_name?: string })?.sponsor_name ?? 'İş ortağı'),
          coinsSpent: Number(row.coins_spent ?? 0),
          createdAt: String(row.created_at ?? new Date().toISOString()),
        }))
      );
    } catch {
      setPendingClaims([]);
    } finally {
      setClaimsLoading(false);
    }
  }, [profile?.id]);

  useEffect(() => {
    if (!activeChild) return;
    loadRewards(activeChild.id);
    loadTherapy(activeChild.id);
    loadParent(activeChild.id);
    loadUsage(activeChild.id).then(setUsedMinutes);
    loadClaims();
  }, [activeChild?.id, profile?.id]);

  const therapyReport = activeChild ? getReport(getAgeGroup(activeChild.age)) : null;
  const settings = activeChild ? getSettings(activeChild.id) : null;
  const currentWorld = useMemo(
    () => getCurrentWorld(unlockedWorlds, completedWorlds),
    [unlockedWorlds, completedWorlds],
  );
  const weeklySessions = countWeeklySessions(therapyReport);
  const screenLimit = normalizeScreenTime(settings?.screenTimeLimitMinutes ?? activeChild?.screen_time_limit ?? 30);
  const pronunciationScore = therapyReport?.overallScore ?? 0;

  const handleApproveClaim = async (claimId: string) => {
    try {
      await resolveSponsorClaim(claimId, true);
      await loadClaims();
      Alert.alert('Onaylandı', 'Sponsor ödülü çocuğunuz için onaylandı.');
    } catch (e: unknown) {
      Alert.alert('Hata', e instanceof Error ? e.message : 'Ödül onaylanamadı.');
    }
  };

  const handleRejectClaim = async (claimId: string) => {
    try {
      await resolveSponsorClaim(claimId, false);
      await loadClaims();
      Alert.alert('Reddedildi', 'Sponsor ödül talebi reddedildi.');
    } catch (e: unknown) {
      Alert.alert('Hata', e instanceof Error ? e.message : 'Ödül reddedilemedi.');
    }
  };

  const quickActions = [
    {
      id: 'reports',
      emoji: '📊',
      label: 'İlerleme',
      sub: `${weeklySessions} seans bu hafta`,
      colors: ['#EDE9FE', '#DDD6FE'] as [string, string],
      onPress: () => router.push('/(parent)/reports'),
    },
    {
      id: 'voice',
      emoji: '🎙️',
      label: 'Ses Kayıtları',
      sub: 'Telaffuz geçmişi',
      colors: ['#DBEAFE', '#BAE6FD'] as [string, string],
      onPress: () => router.push('/(parent)/voice-history'),
    },
    {
      id: 'controls',
      emoji: '🛡️',
      label: 'Kontroller',
      sub: 'Ekran & içerik',
      colors: ['#FFEDD5', '#FED7AA'] as [string, string],
      onPress: () => router.push('/(parent)/screen-time'),
    },
    {
      id: 'therapist',
      emoji: '👩‍⚕️',
      label: 'Terapist',
      sub: 'Notlar & bağlantı',
      colors: ['#D1FAE5', '#A7F3D0'] as [string, string],
      onPress: () => router.push('/(parent)/therapist-connect'),
    },
  ];

  return (
    <View style={styles.root}>
      <ParentDashboardBackground />

      <SafeAreaView style={styles.safe} edges={['top']}>
        <ParentDashboardHeader unreadCount={unreadCount} />

        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          {!activeChild && children.length === 0 && (
            <View style={styles.empty}>
              <Ionicons name="people-outline" size={56} color="#D6D3D1" />
              <Text style={styles.emptyTitle}>Çocuk profili ekle</Text>
              <Text style={styles.emptyText}>Terapi ilerlemesini takip etmek için bir profil oluştur.</Text>
              <Pressable onPress={() => router.push('/(parent)/child-profiles')} style={styles.emptyBtn}>
                <Text style={styles.emptyBtnText}>Çocuk ekle</Text>
              </Pressable>
            </View>
          )}

          {activeChild && settings && therapyReport && (
            <>
              <Pressable onPress={() => router.replace('/(child)/home')} style={styles.childModeWrap}>
                <LinearGradient colors={['#FF8A4C', PARENT.accent, '#C2410C']} style={styles.childModeBtn}>
                  <Text style={styles.childModeEmoji}>🐼</Text>
                  <View style={styles.childModeText}>
                    <Text style={styles.childModeTitle}>Çocuk moduna gir</Text>
                    <Text style={styles.childModeSub}>Oyunlara birlikte başlayın</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={24} color="#fff" />
                </LinearGradient>
              </Pressable>

              <ParentChildOverviewCard
                childName={activeChild.full_name}
                world={currentWorld}
                level={activeChild.level}
                streak={stats.currentStreak}
                weeklySessions={weeklySessions}
              />

              <ParentTodayStatus
                pronunciationScore={pronunciationScore}
                screenUsed={usedMinutes}
                screenLimit={screenLimit}
                streak={stats.currentStreak}
                onScreenTimePress={() => router.push('/(parent)/screen-time')}
                onProgressPress={() => router.push('/(parent)/reports')}
              />

              <ParentQuickActions actions={quickActions} />

              {pendingClaims.length > 0 && (
                <ParentRewardControlSection
                  claims={pendingClaims}
                  loading={claimsLoading}
                  onApprove={handleApproveClaim}
                  onReject={handleRejectClaim}
                />
              )}
            </>
          )}

          {!activeChild && children.length > 0 && (
            <View style={styles.empty}>
              <Text style={styles.emptyTitle}>Çocuk seç</Text>
              <Text style={styles.emptyText}>Profil seçmek için yukarıdaki menüyü kullan.</Text>
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: PARENT.accentBg },
  safe: { flex: 1 },
  scroll: { paddingBottom: 24 },
  childModeWrap: {
    marginHorizontal: 20,
    marginBottom: 16,
    borderRadius: 22,
    overflow: 'hidden',
    shadowColor: PARENT.accent,
    shadowOpacity: 0.3,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  childModeBtn: {
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  childModeEmoji: { fontSize: 32 },
  childModeText: { flex: 1 },
  childModeTitle: { color: '#fff', fontSize: 17, fontWeight: '900' },
  childModeSub: { color: 'rgba(255,255,255,0.9)', fontSize: 12, marginTop: 2 },
  empty: { alignItems: 'center', padding: 40, marginHorizontal: 20 },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: '#44403C', marginTop: 16 },
  emptyText: { fontSize: 13, color: '#A8A29E', textAlign: 'center', marginTop: 8 },
  emptyBtn: {
    marginTop: 20,
    backgroundColor: PARENT.accent,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 14,
  },
  emptyBtnText: { color: '#fff', fontWeight: '800', fontSize: 15 },
});
