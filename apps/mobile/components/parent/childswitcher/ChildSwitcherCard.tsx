import { View, Text, StyleSheet, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import type { ChildSwitcherCardData } from './childSwitcherUtils';
import { getInitials, MASCOT_EMOJI } from './childSwitcherUtils';

interface ChildSwitcherCardProps {
  child: ChildSwitcherCardData;
  active: boolean;
  onPress: () => void;
}

export function ChildSwitcherCard({ child, active, onPress }: ChildSwitcherCardProps) {
  const mascotEmoji = MASCOT_EMOJI[child.mascot] ?? '🐼';

  return (
    <Pressable onPress={onPress} style={[styles.wrap, active && styles.wrapActive]}>
      <LinearGradient
        colors={active ? ['#FFFFFF', '#FFF7ED'] : ['#FFFFFF', '#FFFBEB']}
        style={styles.card}
      >
        {active && (
          <View style={styles.activeBadge}>
            <Ionicons name="checkmark-circle" size={16} color="#EA580C" />
            <Text style={styles.activeText}>Seçildi</Text>
          </View>
        )}

        <View style={styles.avatarRing}>
          <View style={styles.avatar}>
            <Text style={styles.avatarEmoji}>{mascotEmoji}</Text>
          </View>
          <View style={styles.initialsBadge}>
            <Text style={styles.initials}>{getInitials(child.name)}</Text>
          </View>
        </View>

        <Text style={styles.name}>{child.name}</Text>
        <Text style={styles.age}>{child.age} yaş</Text>

        <View style={styles.worldBlock}>
          <Text style={styles.worldLabel}>Mevcut dünya</Text>
          <View style={styles.worldRow}>
            <Text style={styles.worldEmoji}>{child.world.emoji}</Text>
            <Text style={styles.worldName}>{child.world.title}</Text>
          </View>
        </View>

        <View style={styles.streakRow}>
          <Text style={styles.streakEmoji}>🔥</Text>
          <Text style={styles.streakValue}>{child.streak}</Text>
          <Text style={styles.streakLabel}>gün serisi</Text>
        </View>
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginHorizontal: 20,
    marginBottom: 16,
    borderRadius: 28,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  wrapActive: { borderColor: '#FDBA74' },
  card: {
    borderRadius: 26,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FED7AA',
    shadowColor: '#EA580C',
    shadowOpacity: 0.08,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  activeBadge: {
    position: 'absolute',
    top: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFEDD5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  activeText: { fontSize: 11, fontWeight: '800', color: '#C2410C' },
  avatarRing: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#FFEDD5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    borderWidth: 3,
    borderColor: '#FDBA74',
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#FFF7ED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarEmoji: { fontSize: 36 },
  initialsBadge: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#EA580C',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  initials: { fontSize: 12, fontWeight: '900', color: '#fff' },
  name: { fontSize: 24, fontWeight: '900', color: '#292524', textAlign: 'center' },
  age: { fontSize: 14, fontWeight: '600', color: '#78716C', marginTop: 4 },
  worldBlock: {
    marginTop: 18,
    width: '100%',
    backgroundColor: '#FFFBEB',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#FEF3C7',
  },
  worldLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#EA580C',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    textAlign: 'center',
  },
  worldRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 6 },
  worldEmoji: { fontSize: 22 },
  worldName: { fontSize: 16, fontWeight: '800', color: '#44403C' },
  streakRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 14,
    gap: 6,
    backgroundColor: '#FFF7ED',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  streakEmoji: { fontSize: 18 },
  streakValue: { fontSize: 20, fontWeight: '900', color: '#C2410C' },
  streakLabel: { fontSize: 13, fontWeight: '600', color: '#A8A29E' },
});
