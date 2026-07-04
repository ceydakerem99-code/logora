import { View, Text, StyleSheet } from 'react-native';
import { WorldEnvironment } from '../WorldEnvironment';
import type { KidsWorld } from '../../../lib/kids/worlds';
import type { AgeGroup } from '../../../lib/kids/ageConfig';

interface WorldDetailArtworkProps {
  world: KidsWorld;
  ageGroup: AgeGroup;
}

export function WorldDetailArtwork({ world, ageGroup }: WorldDetailArtworkProps) {
  return (
    <View style={styles.wrap}>
      <WorldEnvironment world={world} ageGroup={ageGroup} height={280} />
      <View style={styles.emojiBadge}>
        <Text style={styles.heroEmoji}>{world.emoji}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'relative' },
  emojiBadge: {
    position: 'absolute',
    bottom: 16,
    left: 20,
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  heroEmoji: { fontSize: 36 },
});
