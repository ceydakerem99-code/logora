import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CHILD_UI } from '../ui/ChildDesignSystem';
import type { QuestResetCountdown } from './dailyQuestUtils';

interface DailyQuestTimerStripProps {
  countdown: QuestResetCountdown;
}

export function DailyQuestTimerStrip({ countdown }: DailyQuestTimerStripProps) {
  return (
    <View style={styles.wrap}>
      <View style={styles.iconCircle}>
        <Ionicons name="time-outline" size={18} color={CHILD_UI.purple} />
      </View>
      <View style={styles.meta}>
        <Text style={styles.label}>Görevler yenileniyor</Text>
        <Text style={styles.time}>{countdown.label}</Text>
      </View>
      <Text style={styles.hint}>Gece yarısı yeni görevler</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 16,
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E8EAF6',
    ...CHILD_UI.cardShadow,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: CHILD_UI.purpleLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  meta: { flex: 1 },
  label: { fontSize: 11, fontWeight: '700', color: CHILD_UI.textMuted, textTransform: 'uppercase', letterSpacing: 0.4 },
  time: { fontSize: 22, fontWeight: '900', color: CHILD_UI.purple, marginTop: 2, fontVariant: ['tabular-nums'] },
  hint: { fontSize: 10, fontWeight: '600', color: CHILD_UI.textMuted, maxWidth: 72, textAlign: 'right' },
});
