import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SPACING, RADIUS, SHADOW, TYPOGRAPHY } from '@logora/shared/design';

interface LogoraBadgeProps {
  emoji: string;
  label: string;
  earned?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function LogoraBadge({ emoji, label, earned = true, size = 'md' }: LogoraBadgeProps) {
  const dim = { sm: 56, md: 72, lg: 88 }[size];
  const emojiSize = { sm: 24, md: 32, lg: 40 }[size];

  return (
    <View style={[styles.wrap, !earned && styles.locked]}>
      <LinearGradient
        colors={earned ? ['#FFD93D', '#FFC107', '#FFB300'] : ['#E5E7EB', '#D1D5DB']}
        style={[styles.circle, { width: dim, height: dim, borderRadius: dim / 2 }, earned && SHADOW.glow]}
      >
        <View style={styles.gloss} />
        <Text style={{ fontSize: emojiSize }}>{emoji}</Text>
      </LinearGradient>
      <Text style={[TYPOGRAPHY.caption, styles.label, { fontWeight: '700' }]} numberOfLines={2}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', maxWidth: 88 },
  locked: { opacity: 0.45 },
  circle: { alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: '#FFF8E1' },
  gloss: {
    position: 'absolute',
    top: 8,
    left: 12,
    width: 20,
    height: 10,
    backgroundColor: 'rgba(255,255,255,0.45)',
    borderRadius: 10,
  },
  label: { marginTop: SPACING.sm, textAlign: 'center' },
});
