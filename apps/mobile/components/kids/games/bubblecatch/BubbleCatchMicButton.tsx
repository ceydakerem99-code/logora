import { useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { BouncePressable } from '../../home/BouncePressable';
import { SPACING } from '@logora/shared/design';

interface BubbleCatchMicButtonProps {
  isRecording: boolean;
  isAnalyzing: boolean;
  onPress: () => void;
}

export function BubbleCatchMicButton({ isRecording, isAnalyzing, onPress }: BubbleCatchMicButtonProps) {
  const ringScale = useSharedValue(1);

  useEffect(() => {
    if (isRecording) {
      ringScale.value = withRepeat(
        withSequence(withTiming(1.3, { duration: 650 }), withTiming(1, { duration: 650 })),
        -1,
        true
      );
    } else {
      ringScale.value = withSpring(1);
    }
  }, [isRecording]);

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: ringScale.value }],
    opacity: isRecording ? 0.45 : 0.25,
  }));

  const colors: [string, string] = isRecording
    ? ['#F472B6', '#EC4899']
    : isAnalyzing
      ? ['#64748B', '#475569']
      : ['#0EA5E9', '#0284C7'];

  return (
    <View style={styles.wrap}>
      {isRecording && <Animated.View style={[styles.pulseRing, ringStyle]} />}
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
        {isAnalyzing ? 'Kelimen dinleniyor...' : isRecording ? 'Baloncuk kelimesini söyle!' : 'Mikrofona dokun ve kelimeyi söyle'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingBottom: SPACING.xl },
  pulseRing: {
    position: 'absolute',
    width: 130,
    height: 130,
    borderRadius: 65,
    borderWidth: 3,
    borderColor: '#F472B6',
  },
  btnWrap: { marginTop: SPACING.sm },
  btn: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: 'rgba(255,255,255,0.4)',
    shadowColor: '#0EA5E9',
    shadowOpacity: 0.55,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 10,
  },
  btnRecording: { shadowColor: '#F472B6' },
  hint: {
    marginTop: SPACING.md,
    fontSize: 15,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.92)',
    textAlign: 'center',
    paddingHorizontal: SPACING.xl,
  },
});
