import { View, Text, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChildScoreRing } from './ChildScoreRing';
import { CHILD_UI } from './ChildDesignSystem';

interface ScoreMetric {
  label: string;
  value: number;
}

interface ChildRoundResultProps {
  score: number;
  stars: number;
  word?: string;
  metrics?: ScoreMetric[];
  onRetry: () => void;
  onContinue: () => void;
  onListenAgain?: () => void;
}

function MetricBar({ label, value }: ScoreMetric) {
  return (
    <View style={styles.metricRow}>
      <Text style={styles.metricLabel}>{label}</Text>
      <View style={styles.metricTrack}>
        <View style={[styles.metricFill, { width: `${Math.min(100, value)}%` }]} />
      </View>
      <Text style={styles.metricValue}>{value}</Text>
    </View>
  );
}

export function ChildRoundResult({
  score,
  stars,
  word,
  metrics,
  onRetry,
  onContinue,
  onListenAgain,
}: ChildRoundResultProps) {
  const headline = score >= 80 ? 'Harika! Çok güzel söyledin! ⭐' : score >= 55 ? 'Neredeyse! 👍' : 'Tekrar dene! 💪';
  const defaultMetrics: ScoreMetric[] = metrics ?? [
    { label: 'Telaffuz', value: Math.min(100, score + 5) },
    { label: 'Akıcılık', value: Math.min(100, score - 3) },
    { label: 'Hız', value: Math.min(100, score) },
    { label: 'Ritim', value: Math.min(100, score - 5) },
  ];

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.content}>
        <Text style={styles.title}>Ses Analizi Sonucu</Text>

        <ChildScoreRing score={score} />

        <Text style={styles.headline}>{headline}</Text>
        {word && <Text style={styles.word}>"{word}"</Text>}

        <View style={styles.metrics}>
          {defaultMetrics.map((m) => (
            <MetricBar key={m.label} {...m} />
          ))}
        </View>

        <View style={styles.stars}>
          {[1, 2, 3, 4, 5].map((i) => (
            <Text key={i} style={[styles.star, { opacity: stars >= i ? 1 : 0.2 }]}>⭐</Text>
          ))}
        </View>

        <View style={styles.actions}>
          {onListenAgain && (
            <Pressable onPress={onListenAgain} style={styles.listenBtn}>
              <Text style={styles.listenText}>Tekrar Dinle</Text>
            </Pressable>
          )}
          <Pressable onPress={onRetry} style={styles.retryBtn}>
            <Text style={styles.retryText}>Tekrar Dene</Text>
          </Pressable>
          <Pressable onPress={onContinue} style={styles.continueBtn}>
            <Text style={styles.continueText}>Devam Et</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: CHILD_UI.bg },
  content: { flex: 1, alignItems: 'center', paddingHorizontal: 28, paddingTop: 16, paddingBottom: 40 },
  title: { fontSize: 20, fontWeight: '800', color: CHILD_UI.text, marginBottom: 16 },
  headline: { fontSize: 18, fontWeight: '800', color: CHILD_UI.text, marginTop: 12, textAlign: 'center' },
  word: { fontSize: 14, color: CHILD_UI.textMuted, marginTop: 4, fontWeight: '600' },
  metrics: { width: '100%', marginTop: 20, marginBottom: 12 },
  metricRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10, gap: 8 },
  metricLabel: { width: 72, fontSize: 12, fontWeight: '700', color: CHILD_UI.textSecondary },
  metricTrack: { flex: 1, height: 10, backgroundColor: CHILD_UI.bgSoft, borderRadius: 5, overflow: 'hidden' },
  metricFill: { height: '100%', backgroundColor: CHILD_UI.purple, borderRadius: 5 },
  metricValue: { width: 28, fontSize: 12, fontWeight: '800', color: CHILD_UI.purple, textAlign: 'right' },
  stars: { flexDirection: 'row', gap: 6, marginBottom: 24 },
  star: { fontSize: 28 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, width: '100%', justifyContent: 'center' },
  listenBtn: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: CHILD_UI.radius,
    borderWidth: 2,
    borderColor: CHILD_UI.yellow,
    backgroundColor: CHILD_UI.yellowBg,
  },
  listenText: { fontWeight: '700', color: '#B45309', fontSize: 14 },
  retryBtn: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: CHILD_UI.radius,
    borderWidth: 2,
    borderColor: CHILD_UI.purple,
    backgroundColor: '#fff',
  },
  retryText: { fontWeight: '700', color: CHILD_UI.purple, fontSize: 14 },
  continueBtn: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: CHILD_UI.radius,
    backgroundColor: CHILD_UI.purple,
    ...CHILD_UI.shadow,
  },
  continueText: { fontWeight: '700', color: '#fff', fontSize: 14 },
});
