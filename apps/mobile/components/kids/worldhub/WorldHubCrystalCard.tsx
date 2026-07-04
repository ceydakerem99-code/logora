import { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import type { KidsWorld } from '../../../lib/kids/worlds';
import type { WorldProgressSnapshot } from '../../../lib/kids/worldProgression';
import { HOME, resolveSkyColors } from '../home/homeTheme';

interface WorldHubCrystalCardProps {
  world: KidsWorld;
  progress: WorldProgressSnapshot;
}

export function WorldHubCrystalCard({ world, progress }: WorldHubCrystalCardProps) {
  const fill = useSharedValue(0);
  const colors = resolveSkyColors(world.skyColors);

  useEffect(() => {
    fill.value = withTiming(Math.min(1, progress.completionPercent / 100), { duration: 800 });
  }, [progress.completionPercent]);

  const fillStyle = useAnimatedStyle(() => ({ width: `${fill.value * 100}%` }));

  return (
    <View style={styles.wrap}>
      <LinearGradient colors={[colors[0], colors[1], HOME.lavenderDeep]} style={styles.card}>
        <View style={styles.header}>
          <Text style={styles.crystalEmoji}>{world.majorCrystal.emoji}</Text>
          <View style={styles.meta}>
            <Text style={styles.label}>Ses Kristali</Text>
            <Text style={styles.name}>{world.majorCrystal.name}</Text>
          </View>
          <Text style={styles.percent}>{progress.completionPercent}%</Text>
        </View>

        <Text style={styles.desc}>{world.majorCrystal.description}</Text>

        <View style={styles.track}>
          <Animated.View style={[styles.fillWrap, fillStyle]}>
            <View style={styles.fill} />
          </Animated.View>
        </View>

        <Text style={styles.footer}>
          {progress.crystalRecovered
            ? '✨ Kristal kurtarıldı!'
            : `${progress.gamesWon}/${world.requiredGameWins} oyun · ${progress.chestsFound} sandık`}
        </Text>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginHorizontal: 20, marginBottom: 16 },
  card: {
    borderRadius: 24,
    padding: 18,
    shadowColor: HOME.lavenderDeep,
    shadowOpacity: 0.25,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 5,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 8 },
  crystalEmoji: { fontSize: 36 },
  meta: { flex: 1 },
  label: { fontSize: 10, fontWeight: '800', color: 'rgba(255,255,255,0.85)' },
  name: { fontSize: 16, fontWeight: '900', color: HOME.white },
  percent: { fontSize: 18, fontWeight: '900', color: HOME.white },
  desc: { fontSize: 12, color: 'rgba(255,255,255,0.9)', lineHeight: 17, marginBottom: 12 },
  track: {
    height: 10,
    backgroundColor: 'rgba(255,255,255,0.35)',
    borderRadius: 5,
    overflow: 'hidden',
  },
  fillWrap: { height: '100%' },
  fill: {
    flex: 1,
    backgroundColor: HOME.yellow,
    borderRadius: 5,
  },
  footer: {
    marginTop: 8,
    fontSize: 11,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.85)',
  },
});
