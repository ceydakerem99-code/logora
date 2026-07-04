import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import MascotAvatar from '../../MascotAvatar';
import { CHILD_UI } from './ChildDesignSystem';
import type { MascotType } from '@logora/shared/types/database';

interface ChildHeaderProps {
  coins?: number;
  stars?: number;
  mascot?: MascotType;
  showBack?: boolean;
  onBack?: () => void;
}

export function ChildHeader({ coins = 0, stars = 0, mascot = 'panda', showBack, onBack }: ChildHeaderProps) {
  const router = useRouter();

  return (
    <View style={styles.row}>
      {showBack ? (
        <Pressable onPress={onBack ?? (() => router.back())} style={styles.backBtn} hitSlop={8}>
          <Ionicons name="chevron-back" size={24} color={CHILD_UI.text} />
        </Pressable>
      ) : (
        <View style={styles.sideSlot} />
      )}

      <View style={styles.pills}>
        <View style={[styles.pill, styles.coinPill]}>
          <View style={styles.coinIcon}>
            <Text style={styles.coinIconText}>🪙</Text>
          </View>
          <Text style={styles.pillTextLight}>{coins}</Text>
        </View>
        <View style={[styles.pill, styles.starPill]}>
          <Text style={styles.starIcon}>⭐</Text>
          <Text style={styles.pillTextDark}>{stars}</Text>
        </View>
      </View>

      <Pressable onPress={() => router.push('/(child)/profile')} style={styles.avatarWrap}>
        <MascotAvatar type={mascot} size="sm" showLabel={false} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 8,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sideSlot: { width: 40 },
  pills: { flex: 1, flexDirection: 'row', justifyContent: 'center', gap: 10 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: CHILD_UI.radiusPill,
    minWidth: 88,
    justifyContent: 'center',
  },
  coinPill: { backgroundColor: CHILD_UI.purple },
  starPill: { backgroundColor: CHILD_UI.yellow },
  coinIcon: { marginRight: 6 },
  coinIconText: { fontSize: 16 },
  starIcon: { fontSize: 16, marginRight: 6 },
  pillTextLight: { color: '#fff', fontWeight: '800', fontSize: 15 },
  pillTextDark: { color: CHILD_UI.text, fontWeight: '800', fontSize: 15 },
  avatarWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: CHILD_UI.purpleLight,
    backgroundColor: '#fff',
  },
});
