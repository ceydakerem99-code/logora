import { useEffect, useState } from 'react';
import { View, ScrollView, SafeAreaView, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../stores/authStore';
import { useAdultStore } from '../../stores/adultStore';
import { useExerciseStore } from '../../stores/exerciseStore';
import {
  AdultCard, AdultSectionTitle, useAdultTheme,
  AdultLineChart, AdultStreakDisplay, AdultText, AdultQuickTile,
} from '../../components/adult';
import { SP, RADIUS } from '../../lib/adult/theme';
import { buildWeeklyProgress } from '../../lib/adult/analytics';
import type { DailyPlanItem } from '../../lib/adult/types';

export default function AdultDashboardScreen() {
  const router = useRouter();
  const theme = useAdultTheme();
  const { profile: authProfile } = useAuthStore();
  const {
    profile, stats, sessions, dailyPlan, challenges, isLoaded, load,
    refreshDailyPlan, syncFromVoiceRecords,
  } = useAdultStore();
  const { fetchExercises, fetchVoiceRecords } = useExerciseStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      await load();
      await fetchExercises();
      if (authProfile?.id) await fetchVoiceRecords(authProfile.id);
      await syncFromVoiceRecords();
      await refreshDailyPlan(useExerciseStore.getState().exercises);
      setLoading(false);
    })();
  }, [authProfile?.id]);

  const firstName = authProfile?.full_name?.split(' ')[0] ?? 'Kullanıcı';
  const weeklyData = buildWeeklyProgress(sessions);
  const completedCount = dailyPlan?.items.filter((i) => i.completed).length ?? 0;
  const totalCount = dailyPlan?.items.length ?? 0;
  const nextItem = dailyPlan?.items.find((i) => !i.completed);
  const activeChallenge = challenges.find((c) => c.active);

  const handleStartItem = (item: DailyPlanItem) => {
    if (item.completed) return;
    if (item.exerciseId) {
      router.push({ pathname: '/(adult)/session/[id]', params: { id: item.exerciseId, planItemId: item.id } });
      return;
    }
    if (item.scenarioId) {
      router.push({ pathname: '/(adult)/simulation/[id]', params: { id: item.scenarioId } });
      return;
    }
    if (item.speakingMode) {
      router.push({ pathname: '/(adult)/session/[id]', params: { id: 'public-speaking', mode: item.speakingMode, planItemId: item.id } });
      return;
    }
    if (item.relaxationMode || item.exerciseType === 'breathing' || item.exerciseType === 'pacing') {
      router.push('/(adult)/relaxation');
      return;
    }
    router.push({ pathname: '/(adult)/session/[id]', params: { id: 'voice-test', planItemId: item.id } });
  };

  if (loading || !isLoaded) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.background, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={theme.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: SP.xl }}>
        {/* 1. Greeting + streak */}
        <LinearGradient
          colors={[theme.gradientStart, theme.gradientEnd]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            paddingHorizontal: SP.lg,
            paddingTop: SP.lg,
            paddingBottom: SP.lg,
            borderBottomLeftRadius: RADIUS.xl,
            borderBottomRightRadius: RADIUS.xl,
          }}
        >
          <AdultText variant="label" style={{ color: '#FFFFFF70' }}>LOGORA ADULT</AdultText>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginTop: SP.sm }}>
            <View style={{ flex: 1, paddingRight: SP.md }}>
              <AdultText variant="h1" style={{ color: '#FFF' }}>Merhaba, {firstName}</AdultText>
              <AdultText variant="body" style={{ color: '#FFFFFFBB', marginTop: SP.xs }}>
                {profile.assessment ? 'Kişisel planınız hazır' : 'Konuşma ustalığı yolculuğunuz'}
              </AdultText>
            </View>
            <AdultStreakDisplay days={stats.currentStreak} />
          </View>
        </LinearGradient>

        <View style={{ paddingHorizontal: SP.md, marginTop: SP.md }}>
          {/* 2. Weekly progress — hero */}
          <AdultCard elevated style={{ marginBottom: SP.md, padding: SP.lg }}>
            <AdultSectionTitle title="Haftalık İlerleme" subtitle="Performans trendiniz" />
            <AdultLineChart data={weeklyData} large />
          </AdultCard>

          {/* 3. Today's session */}
          <AdultQuickTile
            subtitle="BUGÜNKÜ SEANS"
            title={nextItem ? nextItem.title : 'Günlük plan tamamlandı'}
            detail={nextItem
              ? `${completedCount}/${totalCount} tamamlandı · ${nextItem.estimatedMinutes} dk`
              : '15 dk adaptif seans başlatın'}
            icon="today"
            iconBg={theme.primaryMuted}
            iconColor={theme.primary}
            onPress={nextItem ? () => handleStartItem(nextItem) : () => router.push('/(adult)/practice-session')}
          />

          {/* 4. Challenge */}
          <AdultQuickTile
            subtitle="MEYDAN OKUMA"
            title={activeChallenge ? activeChallenge.title : 'Yeni hedef başlatın'}
            detail={activeChallenge
              ? `${activeChallenge.progressDays}/${activeChallenge.targetDays} gün tamamlandı`
              : '7, 14 veya 30 günlük program'}
            icon="flag"
            iconBg={theme.accentMuted}
            iconColor={theme.accent}
            onPress={() => router.push('/(adult)/challenges')}
            trailing={activeChallenge ? (
              <View style={{
                width: 40, height: 40, borderRadius: 20,
                backgroundColor: theme.accentMuted, alignItems: 'center', justifyContent: 'center',
              }}>
                <AdultText variant="caption" color="accent" style={{ fontWeight: '700' }}>
                  {Math.round((activeChallenge.progressDays / activeChallenge.targetDays) * 100)}%
                </AdultText>
              </View>
            ) : undefined}
          />

          {/* 5. Simulation */}
          <AdultQuickTile
            subtitle="AI SİMÜLASYON"
            title="Gerçek Hayat Pratiği"
            detail="10 senaryo · dinamik konuşma"
            icon="chatbubbles"
            iconBg={theme.secondaryMuted}
            iconColor={theme.secondary}
            onPress={() => router.push('/(adult)/simulation')}
          />

          {/* 6. Relaxation */}
          <AdultQuickTile
            subtitle="RAHATLAMA"
            title="Nefes & Sakin Konuşma"
            detail="Tempo, nefes ve gevşeme"
            icon="leaf"
            iconBg={theme.primaryMuted}
            iconColor={theme.primary}
            onPress={() => router.push('/(adult)/relaxation')}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
