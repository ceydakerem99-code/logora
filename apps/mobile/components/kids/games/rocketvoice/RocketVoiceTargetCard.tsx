import { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { SPACING, RADIUS, SHADOW } from '@logora/shared/design';

interface RocketVoiceTargetCardProps {
  targetSound: string;
  hint?: string;
  listening: boolean;
}

export function RocketVoiceTargetCard({ targetSound, hint, listening }: RocketVoiceTargetCardProps) {
  const pulse = useSharedValue(1);
  const borderGlow = useSharedValue(0.4);

  useEffect(() => {
    if (listening) {
      pulse.value = withRepeat(
        withSequence(withTiming(1.04, { duration: 500 }), withTiming(1, { duration: 500 })),
        -1,
        true
      );
      borderGlow.value = withRepeat(
        withSequence(withTiming(1, { duration: 600 }), withTiming(0.5, { duration: 600 })),
        -1,
        true
      );
    } else {
      pulse.value = withTiming(1);
      borderGlow.value = withTiming(0.4);
    }
  }, [listening]);

  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
    borderColor: `rgba(255,217,61,${0.35 + borderGlow.value * 0.65})`,
  }));

  return (
    <Animated.View style={[styles.wrap, cardStyle, SHADOW.glow]}>
      <LinearGradient colors={['#4338CA', '#6366F1', '#818CF8']} style={styles.card}>
        <Text style={styles.label}>Hedef Ses</Text>
        <Text style={styles.sound}>{targetSound}</Text>
        <Text style={styles.hint}>{hint ?? 'Roketi doldurmak için bu sesi tut!'}</Text>
        {listening && (
          <View style={styles.listeningRow}>
            <ListeningDot />
            <Text style={styles.listeningText}>Dinleniyor...</Text>
          </View>
        )}
      </LinearGradient>
    </Animated.View>
  );
}

function ListeningDot() {
  const opacity = useSharedValue(1);
  useEffect(() => {
    opacity.value = withRepeat(
      withSequence(withTiming(0.3, { duration: 400 }), withTiming(1, { duration: 400 })),
      -1,
      true
    );
  }, []);
  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return <Animated.View style={[styles.listeningDot, style]} />;
}

const styles = StyleSheet.create({
  wrap: {
    marginHorizontal: SPACING.xl,
    borderRadius: RADIUS.lg,
    borderWidth: 3,
    overflow: 'hidden',
  },
  card: {
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.xl,
    alignItems: 'center',
  },
  label: {
    fontSize: 12,
    fontWeight: '800',
    color: 'rgba(255,255,255,0.75)',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  sound: {
    fontSize: 42,
    fontWeight: '900',
    color: '#FFD93D',
    marginTop: SPACING.sm,
    letterSpacing: 4,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowRadius: 8,
  },
  hint: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.85)',
    marginTop: SPACING.sm,
    textAlign: 'center',
  },
  listeningRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: SPACING.md,
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.pill,
  },
  listeningDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#EF4444',
  },
  listeningText: { fontSize: 13, fontWeight: '800', color: '#fff' },
});
