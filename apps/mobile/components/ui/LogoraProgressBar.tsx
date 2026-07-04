import { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { SPACING, RADIUS, GRADIENTS, ANIMATION, TYPOGRAPHY } from '@logora/shared/design';
import type { AppMode } from '@logora/shared/design';
import { getModeTheme } from '@logora/shared/design';

interface LogoraProgressBarProps {
  progress: number;
  label?: string;
  showPercent?: boolean;
  height?: number;
  mode?: AppMode;
  gradient?: boolean;
}

export function LogoraProgressBar({
  progress,
  label,
  showPercent = true,
  height = 10,
  mode = 'child',
  gradient = true,
}: LogoraProgressBarProps) {
  const theme = getModeTheme(mode);
  const clamped = Math.min(1, Math.max(0, progress));
  const widthAnim = useSharedValue(0);

  useEffect(() => {
    widthAnim.value = withTiming(clamped, { duration: ANIMATION.slow });
  }, [clamped]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${widthAnim.value * 100}%`,
  }));

  return (
    <View style={styles.wrap}>
      {(label || showPercent) && (
        <View style={styles.header}>
          {label && <Text style={[TYPOGRAPHY.caption, { color: theme.colors.textSecondary }]}>{label}</Text>}
          {showPercent && (
            <Text style={[TYPOGRAPHY.caption, { color: theme.colors.primary, fontWeight: '800' }]}>
              {Math.round(clamped * 100)}%
            </Text>
          )}
        </View>
      )}
      <View style={[styles.track, { height, backgroundColor: theme.colors.border, borderRadius: height / 2 }]}>
        <Animated.View style={[styles.fillWrap, fillStyle, { height, borderRadius: height / 2 }]}>
          {gradient ? (
            <LinearGradient
              colors={[...GRADIENTS.progress]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={StyleSheet.absoluteFill}
            />
          ) : (
            <View style={[StyleSheet.absoluteFill, { backgroundColor: theme.colors.primary }]} />
          )}
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: '100%' },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: SPACING.sm },
  track: { overflow: 'hidden', width: '100%' },
  fillWrap: { overflow: 'hidden' },
});
