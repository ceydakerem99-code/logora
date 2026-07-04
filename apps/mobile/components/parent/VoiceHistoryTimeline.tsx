import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { speak as speakText } from '../../lib/safeSpeech';
import type { VoiceHistoryEntry } from '../../lib/parent/types';
import { COLORS } from '@logora/shared/constants';

interface VoiceHistoryTimelineProps {
  entries: VoiceHistoryEntry[];
  onCompare?: (a: VoiceHistoryEntry, b: VoiceHistoryEntry) => void;
}

function scoreColor(score: number) {
  if (score >= 80) return COLORS.success;
  if (score >= 60) return COLORS.secondary;
  return COLORS.error;
}

export function VoiceHistoryTimeline({ entries, onCompare }: VoiceHistoryTimelineProps) {
  if (entries.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyEmoji}>🎤</Text>
        <Text style={styles.emptyText}>Henüz ses kaydı yok</Text>
        <Text style={styles.emptyHint}>Mini oyunlar oynandıkça kayıtlar burada görünür</Text>
      </View>
    );
  }

  return (
    <View style={styles.timeline}>
      {entries.map((entry, i) => (
        <View key={entry.id} style={styles.row}>
          <View style={styles.line}>
            <View style={[styles.dot, { backgroundColor: scoreColor(entry.overallScore) }]} />
            {i < entries.length - 1 && <View style={styles.connector} />}
          </View>
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.word}>{entry.expectedText}</Text>
              <View style={[styles.scoreBadge, { backgroundColor: scoreColor(entry.overallScore) + '20' }]}>
                <Text style={[styles.scoreText, { color: scoreColor(entry.overallScore) }]}>%{entry.overallScore}</Text>
              </View>
            </View>
            {entry.transcript && (
              <Text style={styles.transcript}>Duyulan: "{entry.transcript}"</Text>
            )}
            <View style={styles.meta}>
              <Text style={styles.metaText}>
                {new Date(entry.timestamp).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
              </Text>
              <Pressable
                onPress={() => speakText(entry.expectedText, { language: 'tr-TR' })}
                style={styles.playBtn}
              >
                <Ionicons name="volume-medium" size={16} color={COLORS.primary} />
                <Text style={styles.playText}>Örnek</Text>
              </Pressable>
            </View>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  empty: { alignItems: 'center', padding: 32 },
  emptyEmoji: { fontSize: 40 },
  emptyText: { fontSize: 15, fontWeight: '600', color: '#374151', marginTop: 8 },
  emptyHint: { fontSize: 12, color: '#9CA3AF', marginTop: 4, textAlign: 'center' },
  timeline: { paddingVertical: 8 },
  row: { flexDirection: 'row', marginBottom: 4 },
  line: { width: 24, alignItems: 'center' },
  dot: { width: 12, height: 12, borderRadius: 6 },
  connector: { flex: 1, width: 2, backgroundColor: '#E5E7EB', marginVertical: 2 },
  card: { flex: 1, backgroundColor: '#fff', borderRadius: 14, padding: 12, marginBottom: 10, borderWidth: 1, borderColor: '#F3F4F6' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  word: { fontSize: 15, fontWeight: '700', color: '#374151', flex: 1 },
  scoreBadge: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 },
  scoreText: { fontSize: 12, fontWeight: '800' },
  transcript: { fontSize: 12, color: '#6B7280', marginTop: 6, fontStyle: 'italic' },
  meta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  metaText: { fontSize: 10, color: '#9CA3AF' },
  playBtn: { flexDirection: 'row', alignItems: 'center' },
  playText: { fontSize: 11, color: COLORS.primary, fontWeight: '600', marginLeft: 4 },
});
