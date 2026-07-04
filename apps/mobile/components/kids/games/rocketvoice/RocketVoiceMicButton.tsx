import { useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { BouncePressable } from '../../home/BouncePressable';
import { SPACING, RADIUS } from '@logora/shared/design';

interface RocketVoiceMicButtonProps {
  isRecording: boolean;
  isAnalyzing: boolean;
  onPress: () => void;
}

export function RocketVoiceMicButton({ isRecording, isAnalyzing, onPress }: RocketVoiceMicButtonProps) {
  const ringScale = useSharedValue(1);
  const ringOpacity = useSharedValue(0.5);

  useEffect(() => {
    if (isRecording) {
      ringScale.value = withRepeat(
        withSequence(withTiming(1.35, { duration: 700 }), withTiming(1, { duration: 700 })),
        -1,
        true
      );
      ringOpacity.value = withRepeat(
        withSequence(withTiming(0.15, { duration: 700 }), withTiming(0.45, { duration: 700 })),
        -1,
        true
      );
    } else {
      ringScale.value = withSpring(1);
      ringOpacity.value = withTiming(0.35);
    }
  }, [isRecording]);

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: ringScale.value }],
    opacity: ringOpacity.value,
  }));

  const colors: [string, string] = isRecording
    ? ['#EF4444', '#DC2626']
    : isAnalyzing
      ? ['#64748B', '#475569']
      : ['#6C63FF', '#4338CA'];

  return (
    <View style={styles.wrap}>
      {isRecording && (
        <>
          <Animated.View style={[styles.pulseRing, styles.pulseRingOuter, ringStyle]} />
          <Animated.View style={[styles.pulseRing, styles.pulseRingInner, ringStyle]} />
        </>
      )}

      <BouncePressable onPress={onPress} disabled={isAnalyzing} style={styles.btnWrap}>
        <LinearGradient colors={colors} style={[styles.btn, isRecording && styles.btnRecording]}>
          {isAnalyzing ? (
            <ActivityIndicator color="#fff" size="large" />
          ) : (
            <Ionicons name={isRecording ? 'stop' : 'mic'} size={44} color="#fff" />
          )}
        </LinearGradient>
      </BouncePressable>

      <Text style={styles.hint}>
        {isAnalyzing ? 'Sesin kontrol ediliyor...' : isRecording ? 'Sesi tutmaya devam et!' : 'Konuşmak için dokun'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingBottom: SPACING.xl },
  pulseRing: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    borderColor: '#EF4444',
  },
  pulseRingOuter: { width: 140, height: 140, borderRadius: 70 },
  pulseRingInner: { width: 110, height: 110, borderRadius: 55 },
  btnWrap: { marginTop: SPACING.md },
  btn: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: 'rgba(255,255,255,0.35)',
    shadowColor: '#6C63FF',
    shadowOpacity: 0.5,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 10,
  },
  btnRecording: {
    shadowColor: '#EF4444',
    borderColor: 'rgba(255,255,255,0.5)',
  },
  hint: {
    marginTop: SPACING.md,
    fontSize: 15,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
  },
});
