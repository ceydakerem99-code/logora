import { View, Text, StyleSheet, Pressable } from 'react-native';
import { PARENT } from '../parentTheme';

interface ParentTodayStatusProps {
  pronunciationScore: number;
  screenUsed: number;
  screenLimit: number;
  streak: number;
  onScreenTimePress: () => void;
  onProgressPress: () => void;
}

export function ParentTodayStatus({
  pronunciationScore,
  screenUsed,
  screenLimit,
  streak,
  onScreenTimePress,
  onProgressPress,
}: ParentTodayStatusProps) {
  const screenPct = Math.min(100, Math.round((screenUsed / Math.max(1, screenLimit)) * 100));

  return (
    <View style={styles.wrap}>
      <Pressable onPress={onProgressPress} style={styles.chip}>
        <Text style={styles.chipEmoji}>🗣️</Text>
        <Text style={styles.chipValue}>{pronunciationScore}%</Text>
        <Text style={styles.chipLabel}>Telaffuz</Text>
      </Pressable>

      <Pressable onPress={onScreenTimePress} style={styles.chip}>
        <Text style={styles.chipEmoji}>⏱️</Text>
        <Text style={styles.chipValue}>{screenUsed}/{screenLimit} dk</Text>
        <Text style={styles.chipLabel}>Ekran süresi</Text>
        <View style={styles.miniTrack}>
          <View style={[styles.miniFill, { width: `${screenPct}%` }]} />
        </View>
      </Pressable>

      <View style={styles.chip}>
        <Text style={styles.chipEmoji}>🔥</Text>
        <Text style={styles.chipValue}>{streak}</Text>
        <Text style={styles.chipLabel}>Gün serisi</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 20,
    gap: 8,
  },
  chip: {
    flex: 1,
    backgroundColor: PARENT.white,
    borderRadius: 18,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: PARENT.border,
    shadowColor: PARENT.shadow,
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  chipEmoji: { fontSize: 20, marginBottom: 4 },
  chipValue: { fontSize: 14, fontWeight: '900', color: PARENT.ink },
  chipLabel: { fontSize: 9, fontWeight: '700', color: PARENT.inkSoft, marginTop: 2, textAlign: 'center' },
  miniTrack: {
    width: '100%',
    height: 4,
    backgroundColor: '#F1F5F9',
    borderRadius: 2,
    marginTop: 6,
    overflow: 'hidden',
  },
  miniFill: { height: '100%', backgroundColor: PARENT.accent, borderRadius: 2 },
});
