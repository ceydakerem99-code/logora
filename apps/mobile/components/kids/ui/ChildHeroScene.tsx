import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { getMascotPersonality } from '../../../lib/kids/mascot';
import type { MascotType } from '@logora/shared/types/database';
import { CHILD_UI } from './ChildDesignSystem';

interface ChildHeroSceneProps {
  mascot?: MascotType;
}

export function ChildHeroScene({ mascot = 'lion' }: ChildHeroSceneProps) {
  const personality = getMascotPersonality(mascot);

  return (
    <View style={styles.wrap}>
      <LinearGradient colors={['#D4C4FF', '#E8DEFF', '#FFF8EE']} style={styles.sky}>
        <Text style={[styles.cloud, { top: 24, left: 28 }]}>☁️</Text>
        <Text style={[styles.cloud, { top: 48, right: 40, fontSize: 22 }]}>☁️</Text>
        <Text style={[styles.tree, { left: 16, bottom: 100 }]}>🌲</Text>
        <Text style={[styles.tree, { right: 24, bottom: 88, fontSize: 36 }]}>🌳</Text>
        <Text style={[styles.house, { left: 48, bottom: 72 }]}>🏰</Text>
        <Text style={[styles.house, { right: 56, bottom: 64, fontSize: 26 }]}>🏡</Text>

        <View style={styles.ground}>
          <View style={styles.path} />
        </View>

        <View style={styles.mascotShadow} />
        <View style={[styles.mascotCircle, { backgroundColor: personality.bgColor }]}>
          <Text style={styles.mascotEmoji}>{personality.emoji}</Text>
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    marginHorizontal: 16,
    borderRadius: CHILD_UI.radiusLg,
    overflow: 'hidden',
    ...CHILD_UI.cardShadow,
  },
  sky: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 32 },
  cloud: { position: 'absolute', fontSize: 28, opacity: 0.85 },
  tree: { position: 'absolute', fontSize: 42 },
  house: { position: 'absolute', fontSize: 32 },
  ground: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 90,
    backgroundColor: '#86EFAC',
    borderTopLeftRadius: 60,
    borderTopRightRadius: 60,
  },
  path: {
    position: 'absolute',
    bottom: 20,
    alignSelf: 'center',
    width: 120,
    height: 40,
    backgroundColor: '#FDE68A',
    borderRadius: 20,
    left: '50%',
    marginLeft: -60,
  },
  mascotShadow: {
    width: 140,
    height: 20,
    borderRadius: 999,
    backgroundColor: 'rgba(0,0,0,0.1)',
    marginBottom: -8,
  },
  mascotCircle: {
    width: 180,
    height: 180,
    borderRadius: 90,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: 'rgba(255,255,255,0.8)',
    marginBottom: 24,
  },
  mascotEmoji: { fontSize: 100 },
});
