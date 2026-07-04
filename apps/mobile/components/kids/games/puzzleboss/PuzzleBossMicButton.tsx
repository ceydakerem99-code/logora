import { useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { BouncePressable } from '../../home/BouncePressable';
import { SPACING } from '@logora/shared/design';

interface PuzzleBossMicButtonProps {
  isRecording: boolean;
  isAnalyzing: boolean;
  onPress: () => void;
}

export function PuzzleBossMicButton({ isRecording, isAnalyzing, onPress }: PuzzleBossMicButtonProps) {
  const pulse = useSharedValue(1);

  useEffect(() => {
    if (isRecording) {
      pulse.value = withRepeat(
        withSequence(withTiming(1.3, { duration: 550 }), withTiming(1, { duration: 550 })),
        -1,
        true
      );
    } else {
      pulse.value = withSpring(1);
    }
  }, [isRecording]);

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
    opacity: isRecording ? 0.5 : 0.2,
  }));

  const colors: [string, string] = isRecording
    ? ['#EF4444', '#B91C1C']
    : isAnalyzing
      ? ['#64748B', '#475569']
      : ['#DC2626', '#991B1B'];

  return (
    <View style={styles.wrap}>
      {isRecording && <Animated.View style={[styles.ring, ringStyle]} />}
      <BouncePressable onPress={onPress} disabled={isAnalyzing} style={styles.btnWrap}>
        <LinearGradient colors={colors} style={styles.btn}>
          {isAnalyzing ? (
            <ActivityIndicator color="#fff" size="large" />
          ) : (
            <Ionicons name={isRecording ? 'stop' : 'mic'} size={44} color="#fff" />
          )}
        </LinearGradient>
      </BouncePressable>
      <Text style={styles.hint}>
        {isAnalyzing ? 'Koruyucu dinliyor...' : isRecording ? 'Bulmaca kelimesini söyle!' : 'Koruyucuya cevap vermek için mikrofona dokun'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingBottom: SPACING.xl },
  ring: {
    position: 'absolute',
    width: 128,
    height: 128,
    borderRadius: 64,
    borderWidth: 3,
    borderColor: '#FBBF24',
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
    shadowColor: '#DC2626',
    shadowOpacity: 0.55,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 10,
  },
  hint: {
    marginTop: SPACING.md,
    fontSize: 15,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.92)',
    textAlign: 'center',
    paddingHorizontal: SPACING.xl,
  },
});
