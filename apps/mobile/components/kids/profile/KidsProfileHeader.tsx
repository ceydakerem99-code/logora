import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SPACING, RADIUS } from '@logora/shared/design';
import { getInitials } from './profileUtils';

interface KidsProfileHeaderProps {
  name: string;
  age: number;
  streak: number;
  mascotEmoji: string;
}

export function KidsProfileHeader({ name, age, streak, mascotEmoji }: KidsProfileHeaderProps) {
  const initials = getInitials(name);

  return (
    <LinearGradient colors={['#8B5CF6', '#EC4899', '#F59E0B']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.wrap}>
      <View style={styles.avatarRing}>
        <LinearGradient colors={['#FFFFFF', '#FDE68A']} style={styles.avatar}>
          <Text style={styles.initials}>{initials}</Text>
        </LinearGradient>
        <View style={styles.mascotBadge}>
          <Text style={styles.mascotEmoji}>{mascotEmoji}</Text>
        </View>
      </View>

      <Text style={styles.name}>{name}</Text>
      <Text style={styles.age}>{age} yaş</Text>

      <View style={styles.streakPill}>
        <Text style={styles.streakEmoji}>🔥</Text>
        <Text style={styles.streakText}>{streak} gün serisi</Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.sm,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    alignItems: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.35)',
    shadowColor: '#8B5CF6',
    shadowOpacity: 0.35,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  avatarRing: { position: 'relative', marginBottom: SPACING.md },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: '#FFFFFFAA',
  },
  initials: { fontSize: 32, fontWeight: '900', color: '#7C3AED' },
  mascotBadge: {
    position: 'absolute',
    right: -4,
    bottom: -4,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FDE68A',
  },
  mascotEmoji: { fontSize: 20 },
  name: { fontSize: 26, fontWeight: '900', color: '#fff', textAlign: 'center' },
  age: { fontSize: 14, fontWeight: '700', color: 'rgba(255,255,255,0.9)', marginTop: 4 },
  streakPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: SPACING.md,
    backgroundColor: 'rgba(255,255,255,0.22)',
    paddingHorizontal: SPACING.lg,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  streakEmoji: { fontSize: 18 },
  streakText: { fontSize: 14, fontWeight: '900', color: '#fff' },
});
