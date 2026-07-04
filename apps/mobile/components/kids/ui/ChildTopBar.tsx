import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { CHILD_UI } from './ChildDesignSystem';

interface ChildTopBarProps {
  streak?: number;
  stars?: number;
  coins?: number;
  onGiftPress?: () => void;
}

export function ChildTopBar({ streak = 0, stars = 0, coins = 0, onGiftPress }: ChildTopBarProps) {
  const router = useRouter();

  return (
    <View style={styles.bar}>
      <View style={styles.left}>
        <View style={styles.streakPill}>
          <Text style={styles.streakEmoji}>🔥</Text>
          <Text style={styles.streakText}>{streak}</Text>
        </View>
      </View>

      <View style={styles.center}>
        <View style={styles.coinPill}>
          <Text style={styles.coinEmoji}>🪙</Text>
          <Text style={styles.coinText}>{coins}</Text>
        </View>
        <View style={styles.starPill}>
          <Text style={styles.starEmoji}>⭐</Text>
          <Text style={styles.starText}>{stars}</Text>
        </View>
      </View>

      <View style={styles.right}>
        <Pressable onPress={onGiftPress ?? (() => router.push('/(child)/reward-island'))} style={styles.iconBtn}>
          <Ionicons name="gift" size={22} color={CHILD_UI.purple} />
        </Pressable>
        <Pressable onPress={() => router.push('/(child)/notifications')} style={styles.iconBtn}>
          <Ionicons name="notifications" size={22} color={CHILD_UI.purple} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: CHILD_UI.border,
  },
  left: { width: 72 },
  center: { flexDirection: 'row', gap: 8, flex: 1, justifyContent: 'center' },
  right: { flexDirection: 'row', gap: 4, width: 72, justifyContent: 'flex-end' },
  streakPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF4E6',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: CHILD_UI.radiusPill,
    gap: 4,
  },
  streakEmoji: { fontSize: 14 },
  streakText: { fontSize: 14, fontWeight: '800', color: '#EA580C' },
  coinPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: CHILD_UI.purple,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: CHILD_UI.radiusPill,
    gap: 4,
  },
  coinEmoji: { fontSize: 14 },
  coinText: { fontSize: 14, fontWeight: '800', color: '#fff' },
  starPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: CHILD_UI.yellow,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: CHILD_UI.radiusPill,
    gap: 4,
  },
  starEmoji: { fontSize: 14 },
  starText: { fontSize: 14, fontWeight: '800', color: CHILD_UI.text },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: CHILD_UI.purpleLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
