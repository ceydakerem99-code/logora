import { View, Text, StyleSheet } from 'react-native';
import Animated, { FadeInUp, ZoomIn } from 'react-native-reanimated';
import type { MascotType } from '@logora/shared/types/database';
import type { EquippedAccessories } from '../../../lib/kids/mascot';
import { MascotCharacter } from '../mascot/MascotCharacter';

interface SessionSummaryMascotProps {
  mascot: MascotType;
  message: string;
  sessionStars: number;
  accessories?: EquippedAccessories;
}

export function SessionSummaryMascot({
  mascot,
  message,
  sessionStars,
  accessories,
}: SessionSummaryMascotProps) {
  const state = sessionStars >= 3 ? 'victory' : 'celebrate';

  return (
    <Animated.View entering={ZoomIn.delay(400).duration(500)} style={styles.wrap}>
      <MascotCharacter type={mascot} state={state} size="xl" accessories={accessories} />
      <Animated.View entering={FadeInUp.delay(700).duration(400)} style={styles.bubble}>
        <Text style={styles.bubbleText}>{message}</Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', marginTop: 8, marginBottom: 12 },
  bubble: {
    marginTop: 10,
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 10,
    maxWidth: 300,
  },
  bubbleText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#374151',
    textAlign: 'center',
    lineHeight: 20,
  },
});
