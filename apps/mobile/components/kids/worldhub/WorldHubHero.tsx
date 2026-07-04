import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import type { MascotType } from '@logora/shared/types/database';
import type { KidsWorld } from '../../../lib/kids/worlds';
import type { AgeGroup } from '../../../lib/kids/ageConfig';
import { WorldEnvironment } from '../WorldEnvironment';
import { MascotCharacter } from '../mascot/MascotCharacter';
import { HOME } from '../home/homeTheme';

interface WorldHubHeroProps {
  world: KidsWorld;
  ageGroup: AgeGroup;
  mascot: MascotType;
  dialogue: string;
}

export function WorldHubHero({ world, ageGroup, mascot, dialogue }: WorldHubHeroProps) {
  return (
    <View style={styles.wrap}>
      <View style={styles.scene}>
        <WorldEnvironment world={world} ageGroup={ageGroup} height={200} />
        <LinearGradient
          colors={['transparent', 'rgba(255,255,255,0.15)']}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.emojiBadge}>
          <Text style={styles.emoji}>{world.emoji}</Text>
        </View>
      </View>

      <View style={styles.dialogueRow}>
        <MascotCharacter type={mascot} state="happy" size="sm" />
        <View style={styles.bubble}>
          <Text style={styles.bubbleText}>{dialogue}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginHorizontal: 20, marginBottom: 16 },
  scene: {
    borderRadius: 28,
    overflow: 'hidden',
    height: 200,
    shadowColor: HOME.shadow,
    shadowOpacity: 0.15,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 5,
  },
  emojiBadge: {
    position: 'absolute',
    bottom: 14,
    left: 16,
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: HOME.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.8)',
  },
  emoji: { fontSize: 28 },
  dialogueRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    marginTop: 12,
  },
  bubble: {
    flex: 1,
    backgroundColor: HOME.white,
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 2,
    borderColor: HOME.lavenderSoft,
    shadowColor: HOME.shadow,
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  bubbleText: {
    fontSize: 13,
    fontWeight: '700',
    color: HOME.ink,
    lineHeight: 19,
  },
});
