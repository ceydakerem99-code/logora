import { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { HOME, resolveSkyColors } from './homeTheme';

interface KidsHomeProgressCardProps {
  worldName: string;
  worldEmoji: string;
  skyColors: [string, string, string?];
  level: number;
  xpProgress: number;
  xpLabel: string;
}

export function KidsHomeProgressCard({
  worldName,
  worldEmoji,
  skyColors,
  level,
  xpProgress,
  xpLabel,
}: KidsHomeProgressCardProps) {
  const fill = useSharedValue(0);
  const chestShake = useSharedValue(0);

  useEffect(() => {
    fill.value = withTiming(Math.min(1, xpProgress), { duration: 900 });
  }, [xpProgress]);

  useEffect(() => {
    chestShake.value = withRepeat(
      withSequence(
        withTiming(4, { duration: 80 }),
        withTiming(-4, { duration: 80 }),
        withTiming(0, { duration: 80 }),
        withTiming(0, { duration: 2800 }),
      ),
      -1,
      false,
    );
  }, []);

  const fillStyle = useAnimatedStyle(() => ({ width: `${fill.value * 100}%` }));
  const chestStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${chestShake.value}deg` }],
  }));

  const thumbColors = resolveSkyColors(skyColors);

  return (
    <View style={styles.wrap}>
      <LinearGradient colors={thumbColors} style={styles.thumb}>
        <Text style={styles.thumbForest}>🌲</Text>
        <Text style={styles.thumbEmoji}>{worldEmoji}</Text>
      </LinearGradient>

      <View style={styles.body}>
        <Text style={styles.sectionLabel}>Şu Anki Dünyan</Text>
        <View style={styles.titleRow}>
          <Text style={styles.worldName} numberOfLines={1}>{worldName}</Text>
          <View style={styles.levelBadge}>
            <Text style={styles.levelStar}>⭐</Text>
            <Text style={styles.level}>Seviye {level}</Text>
          </View>
        </View>

        <View style={styles.xpRow}>
          <View style={styles.track}>
            <Animated.View style={[styles.fillWrap, fillStyle]}>
              <LinearGradient
                colors={[HOME.lavender, HOME.lavenderDeep]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={StyleSheet.absoluteFill}
              />
            </Animated.View>
          </View>
        </View>
        <Text style={styles.xpLabel}>{xpLabel}</Text>
      </View>

      <Animated.Text style={[styles.chest, chestStyle]}>🎁</Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 14,
    backgroundColor: HOME.white,
    borderRadius: 24,
    padding: 16,
    gap: 14,
    shadowColor: HOME.shadow,
    shadowOpacity: 0.14,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 5,
  },
  thumb: {
    width: 72,
    height: 72,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: HOME.white,
  },
  thumbForest: { position: 'absolute', bottom: 6, fontSize: 16, opacity: 0.6 },
  thumbEmoji: { fontSize: 32 },
  body: { flex: 1, minWidth: 0 },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: HOME.inkSoft,
    marginBottom: 4,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 10,
  },
  worldName: { fontSize: 16, fontWeight: '900', color: HOME.ink, flex: 1 },
  levelBadge: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  levelStar: { fontSize: 14 },
  level: { fontSize: 12, fontWeight: '800', color: HOME.lavenderDeep },
  xpRow: { flexDirection: 'row', alignItems: 'center' },
  track: {
    flex: 1,
    height: 12,
    backgroundColor: '#F1F5F9',
    borderRadius: 6,
    overflow: 'hidden',
  },
  fillWrap: { height: '100%', borderRadius: 6, overflow: 'hidden' },
  xpLabel: { fontSize: 11, fontWeight: '800', color: HOME.inkSoft, marginTop: 4 },
  chest: { fontSize: 44 },
});
