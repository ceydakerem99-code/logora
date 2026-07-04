import { View, Text, Pressable, StyleSheet } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import type { AdvancementOutcome, TherapyReport } from '../../../lib/kids/therapy/types';
import { getAdvancementLabel } from '../../../lib/kids/therapy/advancement';
import { KIDS_THEME, STORYBOOK_SHADOW } from '../../../lib/kids/theme';
import { MascotCharacter } from '../mascot/MascotCharacter';
import type { MascotType } from '@logora/shared/types/database';

interface TherapySessionSummaryProps {
  mascot: MascotType;
  report: TherapyReport;
  advancement: AdvancementOutcome;
  sessionStars: number;
  coinsEarned: number;
  xpEarned: number;
  onContinue: () => void;
}

export function TherapySessionSummary({
  mascot,
  report,
  advancement,
  sessionStars,
  coinsEarned,
  xpEarned,
  onContinue,
}: TherapySessionSummaryProps) {
  const stars = '⭐'.repeat(sessionStars) + '☆'.repeat(Math.max(0, 3 - sessionStars));

  return (
    <View style={styles.wrap}>
      <Animated.View entering={FadeInUp.duration(400)} style={[styles.card, STORYBOOK_SHADOW.float]}>
        <MascotCharacter type={mascot} state={advancement === 'advance' ? 'victory' : 'happy'} size="md" />
        <Text style={styles.title}>Seans Özeti 📊</Text>

        <View style={styles.scoreRow}>
          <View style={styles.scoreBox}>
            <Text style={styles.scoreVal}>%{report.overallScore || '—'}</Text>
            <Text style={styles.scoreLabel}>Skor</Text>
          </View>
          <View style={styles.scoreBox}>
            <Text style={styles.scoreVal}>{report.currentLevel}</Text>
            <Text style={styles.scoreLabel}>Seviye</Text>
          </View>
          <View style={styles.scoreBox}>
            <Text style={styles.scoreVal}>{stars}</Text>
            <Text style={styles.scoreLabel}>Yıldız</Text>
          </View>
        </View>

        <View style={styles.advanceBox}>
          <Text style={styles.advanceLabel}>{getAdvancementLabel(advancement)}</Text>
          <Text style={styles.stageText}>
            {report.pathwayStageLabel} · Seviye {report.currentLevel}/{report.maxLevel}
          </Text>
        </View>

        {report.strongestPhonemes.length > 0 && (
          <View style={styles.phonemeRow}>
            <Text style={styles.phonemeTitle}>💪 Güçlü sesler:</Text>
            <Text style={styles.phonemeList}>
              {report.strongestPhonemes.map((p) => `${p.phoneme.toUpperCase()} %${p.accuracy}`).join(' · ')}
            </Text>
          </View>
        )}

        {report.weakestPhonemes.length > 0 && (
          <View style={styles.phonemeRow}>
            <Text style={styles.phonemeTitle}>🎯 Çalışılacak:</Text>
            <Text style={styles.phonemeList}>
              {report.weakestPhonemes.map((p) => `${p.phoneme.toUpperCase()} %${p.accuracy}`).join(' · ')}
            </Text>
          </View>
        )}

        <View style={styles.rewardRow}>
          <Text style={styles.rewardText}>💰 +{coinsEarned} · ⚡ +{xpEarned} deneyim</Text>
        </View>

        <Pressable onPress={onContinue} style={styles.btn}>
          <Text style={styles.btnText}>Devam!</Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, justifyContent: 'center', padding: 20 },
  card: { backgroundColor: '#fff', borderRadius: 28, padding: 24, alignItems: 'center' },
  title: { fontSize: 20, fontWeight: 'bold', color: KIDS_THEME.ink, marginTop: 8, marginBottom: 16 },
  scoreRow: { flexDirection: 'row', width: '100%', marginBottom: 16 },
  scoreBox: { flex: 1, alignItems: 'center', backgroundColor: '#F5F3FF', borderRadius: 14, padding: 12, marginHorizontal: 4 },
  scoreVal: { fontSize: 18, fontWeight: 'bold', color: KIDS_THEME.magic },
  scoreLabel: { fontSize: 10, color: KIDS_THEME.inkSoft, marginTop: 2 },
  advanceBox: { backgroundColor: '#ECFDF5', borderRadius: 14, padding: 12, width: '100%', marginBottom: 12 },
  advanceLabel: { fontSize: 14, fontWeight: '700', color: '#059669', textAlign: 'center' },
  stageText: { fontSize: 11, color: KIDS_THEME.inkSoft, textAlign: 'center', marginTop: 4 },
  phonemeRow: { width: '100%', marginBottom: 8 },
  phonemeTitle: { fontSize: 11, fontWeight: '700', color: KIDS_THEME.ink },
  phonemeList: { fontSize: 11, color: KIDS_THEME.inkSoft, marginTop: 2 },
  rewardRow: { marginTop: 8, marginBottom: 16 },
  rewardText: { fontSize: 14, fontWeight: '600', color: KIDS_THEME.ink },
  btn: { backgroundColor: KIDS_THEME.magic, borderRadius: 16, paddingVertical: 14, paddingHorizontal: 48 },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});
