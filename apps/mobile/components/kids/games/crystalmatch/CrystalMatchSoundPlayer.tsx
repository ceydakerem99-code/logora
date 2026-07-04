import { useEffect } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { SPACING, RADIUS } from '@logora/shared/design';

interface CrystalMatchSoundPlayerProps {
  isPlaying: boolean;
  soundLabel: string;
  onReplay: () => void;
}

export function CrystalMatchSoundPlayer({ isPlaying, soundLabel, onReplay }: CrystalMatchSoundPlayerProps) {
  const wave = useSharedValue(0.4);

  useEffect(() => {
    if (isPlaying) {
      wave.value = withRepeat(
        withSequence(withTiming(1, { duration: 300 }), withTiming(0.3, { duration: 300 })),
        -1,
        true
      );
    } else {
      wave.value = withTiming(0.4);
    }
  }, [isPlaying]);

  const bar1 = useAnimatedStyle(() => ({ height: 12 + wave.value * 20 }));
  const bar2 = useAnimatedStyle(() => ({ height: 8 + wave.value * 28 }));
  const bar3 = useAnimatedStyle(() => ({ height: 14 + wave.value * 16 }));

  return (
    <View style={styles.wrap}>
      <LinearGradient colors={['#065F46', '#10B981']} style={styles.card}>
        <View style={styles.row}>
          <View style={styles.waveRow}>
            <Animated.View style={[styles.bar, bar1]} />
            <Animated.View style={[styles.bar, bar2]} />
            <Animated.View style={[styles.bar, bar3]} />
            <Animated.View style={[styles.bar, bar2]} />
            <Animated.View style={[styles.bar, bar1]} />
          </View>
          <View style={styles.textCol}>
            <Text style={styles.title}>{isPlaying ? 'Dinle...' : 'Orman Sesi'}</Text>
            <Text style={styles.sound}>{soundLabel}</Text>
          </View>
          <Pressable onPress={onReplay} style={styles.replayBtn} hitSlop={8}>
            <Ionicons name="volume-high" size={26} color="#fff" />
          </Pressable>
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: SPACING.xl, marginBottom: SPACING.lg },
  card: {
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  waveRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 4, height: 36 },
  bar: { width: 5, backgroundColor: '#FFD93D', borderRadius: 3 },
  textCol: { flex: 1 },
  title: { fontSize: 12, fontWeight: '700', color: 'rgba(255,255,255,0.8)', textTransform: 'uppercase' },
  sound: { fontSize: 20, fontWeight: '900', color: '#fff', marginTop: 2 },
  replayBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
