import { View, Text, StyleSheet } from 'react-native';
import { SPACING, RADIUS } from '@logora/shared/design';

export interface ProfileBadgeItem {
  id: string;
  name: string;
  icon: string;
  description: string;
  unlocked: boolean;
}

interface KidsProfileBadgesProps {
  badges: ProfileBadgeItem[];
}

export function KidsProfileBadges({ badges }: KidsProfileBadgesProps) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.sectionTitle}>Rozetler</Text>
      <View style={styles.grid}>
        {badges.map((badge) => (
          <View key={badge.id} style={[styles.badge, !badge.unlocked && styles.locked]}>
            <View style={[styles.iconCircle, badge.unlocked && styles.iconUnlocked]}>
              <Text style={styles.icon}>{badge.unlocked ? badge.icon : '🔒'}</Text>
            </View>
            <Text style={styles.name} numberOfLines={2}>
              {badge.name}
            </Text>
            {!badge.unlocked && <Text style={styles.hint} numberOfLines={2}>{badge.description}</Text>}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.lg,
    backgroundColor: '#FFFFFFEE',
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 2,
    borderColor: '#FDE68A',
  },
  sectionTitle: { fontSize: 16, fontWeight: '900', color: '#B45309', marginBottom: SPACING.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  badge: {
    width: '30%',
    flexGrow: 1,
    minWidth: 96,
    alignItems: 'center',
    backgroundColor: '#FFFBEB',
    borderRadius: RADIUS.lg,
    padding: SPACING.sm,
    borderWidth: 2,
    borderColor: '#FDE68A',
  },
  locked: { opacity: 0.55, backgroundColor: '#F3F4F6', borderColor: '#E5E7EB' },
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  iconUnlocked: { backgroundColor: '#FDE68A', shadowColor: '#F59E0B', shadowOpacity: 0.4, shadowRadius: 8 },
  icon: { fontSize: 26 },
  name: { fontSize: 10, fontWeight: '900', color: '#92400E', textAlign: 'center' },
  hint: { fontSize: 8, fontWeight: '600', color: '#9CA3AF', textAlign: 'center', marginTop: 4 },
});
