import { useEffect, useState } from 'react';
import { View, ScrollView, SafeAreaView, Pressable, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../stores/authStore';
import { useAdultStore } from '../../stores/adultStore';
import { useExerciseStore } from '../../stores/exerciseStore';
import {
  AdultCard, AdultSectionTitle, AdultProgressBar, useAdultTheme,
  AdultLineChart, AdultBarChart, AdultPhonemeHeatmap, AdultStreakCalendar,
  AdultScreenHeader, AdultText, AdultMilestoneBanner,
} from '../../components/adult';
import { SP, RADIUS } from '../../lib/adult/theme';
import {
  aggregatePhonemes, buildWeeklyProgress, buildMonthlyProgress,
  getOverallScore, getScoreChange, getDetailedProgress,
} from '../../lib/adult/analytics';

type Period = 'weekly' | 'monthly';

export default function AdultProgressScreen() {
  const theme = useAdultTheme();
  const router = useRouter();
  const { profile: authProfile } = useAuthStore();
  const { sessions, stats, achievements, load, syncFromVoiceRecords } = useAdultStore();
  const { fetchVoiceRecords } = useExerciseStore();
  const [period, setPeriod] = useState<Period>('weekly');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      await load();
      if (authProfile?.id) await fetchVoiceRecords(authProfile.id);
      await syncFromVoiceRecords();
      setLoading(false);
    })();
  }, [authProfile?.id]);

  const overallScore = getOverallScore(sessions);
  const scoreChange = getScoreChange(sessions);
  const detail = getDetailedProgress(sessions, stats);
  const phonemes = aggregatePhonemes(sessions);
  const chartData = period === 'weekly' ? buildWeeklyProgress(sessions) : buildMonthlyProgress(sessions);
  const sessionDates = sessions.map((s) => s.timestamp);
  const unlockedCount = achievements.filter((a) => a.unlockedAt).length;

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.background, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={theme.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <AdultScreenHeader title="İlerleme" subtitle="Veri odaklı konuşma analizi" />

      <ScrollView
        contentContainerStyle={{ padding: SP.md, paddingBottom: SP.xxl }}
        showsVerticalScrollIndicator={false}
      >
        {scoreChange > 0 && (
          <AdultMilestoneBanner
            title="Harika ilerleme!"
            subtitle={`Genel skorunuz %${overallScore}`}
            delta={scoreChange}
          />
        )}

        <View style={{ flexDirection: 'row', gap: SP.sm, marginBottom: SP.md }}>
          {[
            { label: 'Genel', value: `%${overallScore || '—'}`, highlight: true },
            { label: 'Telaffuz', value: `${detail.pronunciationImprovement >= 0 ? '+' : ''}${detail.pronunciationImprovement}%` },
            { label: 'Akıcılık', value: `${detail.fluencyImprovement >= 0 ? '+' : ''}${detail.fluencyImprovement}%` },
          ].map((m) => (
            <AdultCard key={m.label} elevated={m.highlight} style={{ flex: 1, padding: SP.md, alignItems: 'center' }}>
              <AdultText variant="label" color="muted">{m.label}</AdultText>
              <AdultText variant="h2" color="primary" style={{ marginTop: SP.xs }}>{m.value}</AdultText>
            </AdultCard>
          ))}
        </View>

        <View style={{
          flexDirection: 'row', backgroundColor: theme.surface, borderRadius: RADIUS.lg,
          padding: SP.xs, marginBottom: SP.md, borderWidth: 1, borderColor: theme.border,
        }}>
          {(['weekly', 'monthly'] as Period[]).map((p) => (
            <Pressable
              key={p}
              onPress={() => setPeriod(p)}
              style={{
                flex: 1, paddingVertical: SP.sm + 4, borderRadius: RADIUS.md, alignItems: 'center',
                backgroundColor: period === p ? theme.primaryMuted : 'transparent',
              }}
            >
              <AdultText variant="caption" color={period === p ? 'primary' : 'muted'} style={{ fontWeight: '700' }}>
                {p === 'weekly' ? 'Haftalık' : 'Aylık'}
              </AdultText>
            </Pressable>
          ))}
        </View>

        <AdultCard elevated style={{ marginBottom: SP.md }}>
          <AdultSectionTitle title="Performans Trendi" />
          {period === 'weekly' ? <AdultLineChart data={chartData} large /> : <AdultBarChart data={chartData} />}
        </AdultCard>

        <AdultCard style={{ marginBottom: SP.md }}>
          <AdultSectionTitle
            title="Tutarlılık"
            subtitle={`${detail.streakGrowth} gün seri · ${detail.consistencyScore}% haftalık`}
          />
          <AdultStreakCalendar sessionDates={sessionDates} />
          <View style={{ flexDirection: 'row', marginTop: SP.md, gap: SP.xl }}>
            <View>
              <AdultText variant="label" color="muted">KONUŞMA</AdultText>
              <AdultText variant="h2">{detail.totalSpeakingMinutes} dk</AdultText>
            </View>
            <View>
              <AdultText variant="label" color="muted">SEANS</AdultText>
              <AdultText variant="h2">{stats.totalSessions}</AdultText>
            </View>
            <View>
              <AdultText variant="label" color="muted">BAŞARIM</AdultText>
              <AdultText variant="h2" color="accent">{unlockedCount}</AdultText>
            </View>
          </View>
        </AdultCard>

        <AdultCard style={{ marginBottom: SP.md }}>
          <AdultSectionTitle title="Fonem Haritası" subtitle="Koyu yeşil = güçlü telaffuz" />
          {phonemes.length > 0 ? (
            <AdultPhonemeHeatmap phonemes={phonemes} />
          ) : (
            <AdultText variant="caption" color="muted">Henüz yeterli veri yok — pratik yapmaya devam edin</AdultText>
          )}
        </AdultCard>

        <AdultText variant="label" color="muted" style={{ marginBottom: SP.sm }}>KARŞILAŞTIRMA</AdultText>
        <View style={{ flexDirection: 'row', gap: SP.sm, marginBottom: SP.md }}>
          <AdultCard elevated style={{ flex: 1 }}>
            <AdultText variant="h3" color="accent" style={{ marginBottom: SP.sm }}>Güçlü</AdultText>
            {phonemes.slice(0, 3).map((p) => (
              <AdultProgressBar key={p.phoneme} label={p.phoneme.toUpperCase()} value={p.accuracy} color={theme.accent} />
            ))}
            {phonemes.length === 0 && <AdultText variant="caption" color="muted">—</AdultText>}
          </AdultCard>
          <AdultCard style={{ flex: 1 }}>
            <AdultText variant="h3" color="secondary" style={{ marginBottom: SP.sm }}>Gelişim</AdultText>
            {[...phonemes].reverse().slice(0, 3).map((p) => (
              <AdultProgressBar key={p.phoneme} label={p.phoneme.toUpperCase()} value={p.accuracy} color={theme.secondary} />
            ))}
            {phonemes.length === 0 && <AdultText variant="caption" color="muted">—</AdultText>}
          </AdultCard>
        </View>

        <AdultCard onPress={() => router.push('/(adult)/voice-history')} elevated>
          <AdultText variant="h3">Ses Geçmişi & Karşılaştırma</AdultText>
          <AdultText variant="caption" color="muted" style={{ marginTop: SP.xs }}>
            {sessions.length} kayıt · waveform · eski vs yeni
          </AdultText>
        </AdultCard>
      </ScrollView>
    </SafeAreaView>
  );
}
