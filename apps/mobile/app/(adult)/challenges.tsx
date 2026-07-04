import { useEffect, useState } from 'react';
import { View, ScrollView, SafeAreaView, TextInput, Alert } from 'react-native';
import { useAdultStore } from '../../stores/adultStore';
import {
  AdultCard, AdultAchievementBadge, AdultSectionTitle, useAdultTheme,
  AdultBackHeader, AdultText, AdultButton, AdultProgressRing,
} from '../../components/adult';
import { getDetailedProgress } from '../../lib/adult/analytics';
import { SP, RADIUS } from '../../lib/adult/theme';

export default function ChallengesScreen() {
  const theme = useAdultTheme();
  const { challenges, achievements, stats, sessions, load, startChallenge } = useAdultStore();
  const [customTitle, setCustomTitle] = useState('');

  useEffect(() => { load(); }, []);

  const activeChallenge = challenges.find((c) => c.active);
  const detail = getDetailedProgress(sessions, stats);
  const progressPct = activeChallenge
    ? Math.round((activeChallenge.progressDays / activeChallenge.targetDays) * 100)
    : 0;
  const daysLeft = activeChallenge
    ? Math.max(0, activeChallenge.targetDays - activeChallenge.progressDays)
    : 0;

  const challengeOptions = [
    { type: '7_day' as const, label: '7 Günlük Meydan Okuma', desc: '7 gün üst üste pratik', reward: 'Seri rozeti' },
    { type: '14_day' as const, label: '14 Günlük Meydan Okuma', desc: '2 haftalık tutarlılık', reward: 'Akıcılık bonusu' },
    { type: '30_day' as const, label: '30 Günlük Meydan Okuma', desc: 'Uzun vadeli alışkanlık', reward: 'Ustalık rozeti' },
    { type: 'custom' as const, label: 'Özgüven Geliştirici', desc: 'Kişisel hedef belirleyin', reward: 'Özel rozet', custom: true },
  ];

  const handleCustomChallenge = () => {
    if (!customTitle.trim()) {
      Alert.alert('Hata', 'Lütfen bir hedef adı girin.');
      return;
    }
    startChallenge('custom', customTitle.trim());
    setCustomTitle('');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <AdultBackHeader title="Meydan Okumalar" subtitle="Hedefler & ödüller" />

      <ScrollView contentContainerStyle={{ padding: SP.md, paddingBottom: SP.xxl }} showsVerticalScrollIndicator={false}>
        {activeChallenge ? (
          <AdultCard elevated style={{ marginBottom: SP.lg, alignItems: 'center', padding: SP.lg }}>
            <AdultText variant="label" color="muted">AKTİF MEYDAN OKUMA</AdultText>
            <AdultText variant="h2" style={{ marginTop: SP.sm, textAlign: 'center' }}>{activeChallenge.title}</AdultText>

            <View style={{ marginVertical: SP.lg }}>
              <AdultProgressRing
                progress={progressPct}
                size={140}
                label={`${progressPct}%`}
                sublabel={`${daysLeft} gün kaldı`}
                color={theme.accent}
              />
            </View>

            <View style={{ width: '100%', flexDirection: 'row', gap: SP.sm }}>
              <AdultCard style={{ flex: 1, alignItems: 'center', padding: SP.sm }}>
                <AdultText variant="caption" color="muted">Telaffuz</AdultText>
                <AdultText variant="h3" color="accent">
                  {detail.pronunciationImprovement >= 0 ? '+' : ''}{detail.pronunciationImprovement}%
                </AdultText>
              </AdultCard>
              <AdultCard style={{ flex: 1, alignItems: 'center', padding: SP.sm }}>
                <AdultText variant="caption" color="muted">Akıcılık</AdultText>
                <AdultText variant="h3" color="accent">
                  {detail.fluencyImprovement >= 0 ? '+' : ''}{detail.fluencyImprovement}%
                </AdultText>
              </AdultCard>
            </View>

            <AdultText variant="caption" color="muted" style={{ marginTop: SP.md }}>
              {activeChallenge.progressDays}/{activeChallenge.targetDays} gün tamamlandı
            </AdultText>
          </AdultCard>
        ) : (
          <View style={{ marginBottom: SP.lg }}>
            <AdultText variant="label" color="muted" style={{ marginBottom: SP.sm }}>BAŞLAT</AdultText>
            {challengeOptions.filter((c) => !c.custom).map((c) => (
              <AdultCard key={c.type} onPress={() => startChallenge(c.type)} style={{ marginBottom: SP.sm }}>
                <AdultText variant="h3">{c.label}</AdultText>
                <AdultText variant="caption" color="muted" style={{ marginTop: SP.xs }}>{c.desc}</AdultText>
                <View style={{
                  marginTop: SP.sm,
                  alignSelf: 'flex-start',
                  backgroundColor: theme.accentMuted,
                  borderRadius: RADIUS.pill,
                  paddingHorizontal: SP.sm + 4,
                  paddingVertical: SP.xs,
                }}>
                  <AdultText variant="caption" color="accent" style={{ fontWeight: '600' }}>{c.reward}</AdultText>
                </View>
              </AdultCard>
            ))}

            <AdultCard style={{ marginTop: SP.sm }}>
              <AdultText variant="h3" style={{ marginBottom: SP.sm }}>Özel Meydan Okuma</AdultText>
              <TextInput
                value={customTitle}
                onChangeText={setCustomTitle}
                placeholder="Hedef adı (ör. Haftalık sunum pratiği)"
                placeholderTextColor={theme.textMuted}
                style={{
                  borderWidth: 1, borderColor: theme.border, borderRadius: RADIUS.lg,
                  padding: SP.md, color: theme.text, marginBottom: SP.md, fontSize: 16,
                }}
              />
              <AdultButton label="Başlat" onPress={handleCustomChallenge} fullWidth />
            </AdultCard>
          </View>
        )}

        <AdultSectionTitle
          title="Başarımlar"
          subtitle={`${achievements.filter((a) => a.unlockedAt).length}/${achievements.length} açıldı · ${stats.currentStreak} gün seri`}
        />
        {achievements.map((a) => (
          <AdultAchievementBadge key={a.id} achievement={a} />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
