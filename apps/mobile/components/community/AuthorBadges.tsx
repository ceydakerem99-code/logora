import { View, Text, StyleSheet } from 'react-native';
import { BADGE_LABELS, type CommunityBadgeType } from '@logora/shared/community';

interface AuthorBadgesProps {
  badges: CommunityBadgeType[];
  compact?: boolean;
}

export function AuthorBadges({ badges, compact }: AuthorBadgesProps) {
  if (!badges.length) return null;

  return (
    <View style={styles.row}>
      {badges.slice(0, compact ? 2 : 4).map((b) => (
        <View key={b} style={[styles.badge, compact && styles.badgeCompact]}>
          <Text style={styles.emoji}>{BADGE_LABELS[b].emoji}</Text>
          {!compact && <Text style={styles.label}>{BADGE_LABELS[b].label}</Text>}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  badgeCompact: { paddingHorizontal: 6, paddingVertical: 2 },
  emoji: { fontSize: 12 },
  label: { fontSize: 10, fontWeight: '700', color: '#92400E' },
});
