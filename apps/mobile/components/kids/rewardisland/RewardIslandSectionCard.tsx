import { View, Text, StyleSheet, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { SPACING, RADIUS } from '@logora/shared/design';

interface RewardIslandSectionCardProps {
  emoji: string;
  title: string;
  subtitle: string;
  colors: [string, string];
  expanded: boolean;
  onPress: () => void;
  preview?: string;
  badge?: string;
}

export function RewardIslandSectionCard({
  emoji,
  title,
  subtitle,
  colors,
  expanded,
  onPress,
  preview,
  badge,
}: RewardIslandSectionCardProps) {
  return (
    <Pressable onPress={onPress} style={styles.wrap}>
      <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.card}>
        <View style={styles.left}>
          <Text style={styles.emoji}>{emoji}</Text>
          <View style={styles.textBlock}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.subtitle}>{subtitle}</Text>
            {preview && <Text style={styles.preview} numberOfLines={1}>{preview}</Text>}
          </View>
        </View>
        <View style={styles.right}>
          {badge && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{badge}</Text>
            </View>
          )}
          <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={22} color="#fff" />
        </View>
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: SPACING.md },
  card: {
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.35)',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
    minHeight: 88,
  },
  left: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  emoji: { fontSize: 40 },
  textBlock: { flex: 1 },
  title: { fontSize: 18, fontWeight: '900', color: '#fff' },
  subtitle: { fontSize: 12, fontWeight: '600', color: 'rgba(255,255,255,0.9)', marginTop: 2 },
  preview: { fontSize: 11, fontWeight: '700', color: 'rgba(255,255,255,0.75)', marginTop: 6 },
  right: { alignItems: 'flex-end', gap: 8 },
  badge: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
  },
  badgeText: { fontSize: 9, fontWeight: '900', color: '#fff', textTransform: 'uppercase' },
});
