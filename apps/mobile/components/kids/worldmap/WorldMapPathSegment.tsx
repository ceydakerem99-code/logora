import { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';

interface WorldMapPathSegmentProps {
  active: boolean;
  height?: number;
  zigzag?: 'left' | 'right' | 'center';
}

export function WorldMapPathSegment({ active, height = 56, zigzag = 'center' }: WorldMapPathSegmentProps) {
  const glow = useSharedValue(active ? 0.6 : 0.2);

  useEffect(() => {
    if (active) {
      glow.value = withRepeat(
        withSequence(withTiming(1, { duration: 900 }), withTiming(0.5, { duration: 900 })),
        -1,
        true
      );
    }
  }, [active]);

  const animStyle = useAnimatedStyle(() => ({ opacity: glow.value }));

  const align = zigzag === 'left' ? 'flex-start' : zigzag === 'right' ? 'flex-end' : 'center';

  return (
    <View style={[styles.wrap, { height, alignItems: align as any }]}>
      <Animated.View style={[styles.pathCol, animStyle]}>
        {active ? (
          <LinearGradient
            colors={['#6C63FF', '#FFD93D', '#9B8CFF']}
            style={styles.pathActive}
          />
        ) : (
          <View style={styles.pathLocked} />
        )}
        <View style={[styles.nodeDot, active && styles.nodeDotActive]} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 48, justifyContent: 'center' },
  pathCol: { alignItems: 'center', height: '100%', justifyContent: 'center' },
  pathActive: { width: 6, flex: 1, borderRadius: 3, shadowColor: '#FFD93D', shadowOpacity: 0.8, shadowRadius: 8 },
  pathLocked: {
    width: 4,
    flex: 1,
    borderRadius: 2,
    backgroundColor: 'rgba(148,163,184,0.35)',
    borderStyle: 'dashed',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  nodeDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#94A3B8', marginTop: 4 },
  nodeDotActive: { backgroundColor: '#FFD93D', shadowColor: '#FFD93D', shadowOpacity: 1, shadowRadius: 8 },
});
