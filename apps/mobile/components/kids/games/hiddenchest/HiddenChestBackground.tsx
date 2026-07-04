import { View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { getWorld, type WorldId } from '../../../../lib/kids/worlds';

interface HiddenChestBackgroundProps {
  worldId: WorldId;
}

export function HiddenChestBackground({ worldId }: HiddenChestBackgroundProps) {
  const world = getWorld(worldId);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient
        colors={[world.skyColors[0], world.skyColors[1], world.skyColors[2] ?? world.groundColor]}
        locations={[0, 0.55, 1]}
        style={StyleSheet.absoluteFill}
      />
      <View style={[styles.ground, { backgroundColor: world.groundColor + 'CC' }]} />
      <View style={styles.worldBadge}>
        <LinearGradient colors={[world.accentColor + '88', world.accentColor + '33']} style={styles.badgeGrad}>
          <View />
        </LinearGradient>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  ground: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 120,
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
  },
  worldBadge: {
    position: 'absolute',
    top: 100,
    right: 24,
    width: 64,
    height: 64,
    borderRadius: 32,
    overflow: 'hidden',
    opacity: 0.35,
  },
  badgeGrad: { flex: 1 },
});
