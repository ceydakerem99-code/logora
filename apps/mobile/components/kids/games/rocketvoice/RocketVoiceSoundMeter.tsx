import { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { SPACING, RADIUS } from '@logora/shared/design';

interface RocketVoiceSoundMeterProps {
  level: number;
  isActive: boolean;
}

export function RocketVoiceSoundMeter({ level, isActive }: RocketVoiceSoundMeterProps) {
  const fill = useSharedValue(0);
  const glow = useSharedValue(0.3);

  useEffect(() => {
    fill.value = withSpring(Math.min(1, Math.max(0, level)), { damping: 12, stiffness: 120 });
    glow.value = withTiming(isActive ? 1 : 0.35, { duration: 200 });
  }, [level, isActive]);

  const fillStyle = useAnimatedStyle(() => ({
    height: `${fill.value * 100}%`,
  }));

  const glowStyle = useAnimatedStyle(() => ({
    shadowOpacity: glow.value * 0.9,
    opacity: 0.7 + glow.value * 0.3,
  }));

  return (
    <Animated.View style={[styles.wrap, glowStyle]}>
      <Text style={styles.label}>GÜÇ</Text>
      <View style={styles.track}>
        <Animated.View style={[styles.fillWrap, fillStyle]}>
          <LinearGradient
            colors={isActive ? ['#FFD93D', '#F97316', '#EF4444'] : ['#818CF8', '#6366F1']}
            style={styles.fill}
          />
        </Animated.View>
        {[0.25, 0.5, 0.75].map((tick) => (
          <View key={tick} style={[styles.tick, { bottom: `${tick * 100}%` }]} />
        ))}
      </View>
      <Text style={styles.percent}>{Math.round(level * 100)}%</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: 56,
    alignItems: 'center',
    shadowColor: '#FFD93D',
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 0 },
  },
  label: { fontSize: 9, fontWeight: '900', color: 'rgba(255,255,255,0.7)', letterSpacing: 1, marginBottom: SPACING.sm },
  track: {
    width: 28,
    height: 160,
    backgroundColor: 'rgba(15,23,42,0.55)',
    borderRadius: RADIUS.pill,
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'flex-end',
  },
  fillWrap: { width: '100%', overflow: 'hidden', borderRadius: RADIUS.pill },
  fill: { flex: 1, minHeight: 8, width: '100%' },
  tick: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  percent: { fontSize: 11, fontWeight: '800', color: '#FFD93D', marginTop: SPACING.sm },
});
