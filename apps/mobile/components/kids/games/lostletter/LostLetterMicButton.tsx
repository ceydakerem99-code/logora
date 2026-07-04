import { useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { BouncePressable } from '../../home/BouncePressable';
import { SPACING } from '@logora/shared/design';

interface LostLetterMicButtonProps {
  isRecording: boolean;
  isAnalyzing: boolean;
  enabled: boolean;
  letter?: string;
  onPress: () => void;
}

export function LostLetterMicButton({ isRecording, isAnalyzing, enabled, letter, onPress }: LostLetterMicButtonProps) {
  const pulse = useSharedValue(1);

  useEffect(() => {
    if (isRecording) {
      pulse.value = withRepeat(
        withSequence(withTiming(1.28, { duration: 550 }), withTiming(1, { duration: 550 })),
        -1,
        true
      );
    } else {
      pulse.value = withSpring(1);
    }
  }, [isRecording]);

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
    opacity: isRecording ? 0.45 : 0.22,
  }));

  const colors: [string, string] = !enabled
    ? ['#475569', '#334155']
    : isRecording
      ? ['#EF4444', '#DC2626']
      : isAnalyzing
        ? ['#64748B', '#475569']
        : ['#10B981', '#059669'];

  return (
    <View style={styles.wrap}>
      {isRecording && <Animated.View style={[styles.ring, ringStyle]} />}
      <BouncePressable onPress={onPress} disabled={isAnalyzing || !enabled} style={styles.btnWrap}>
        <LinearGradient colors={colors} style={[styles.btn, !enabled && styles.btnDisabled]}>
          {isAnalyzing ? (
            <ActivityIndicator color="#fff" size="large" />
          ) : (
            <Ionicons name={isRecording ? 'stop' : 'mic'} size={44} color="#fff" />
          )}
        </LinearGradient>
      </BouncePressable>
      <Text style={styles.hint}>
        {!enabled
          ? 'Ormandaki parlayan harfe dokun!'
          : isAnalyzing
            ? 'Harf dinleniyor...'
            : isRecording
              ? `"${letter ?? 'harfi'}" de!`
              : `"${letter ?? 'harfi'}" telaffuz etmek için mikrofona dokun`}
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
    borderColor: '#6EE7B7',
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
    shadowColor: '#10B981',
    shadowOpacity: 0.55,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 10,
  },
  btnDisabled: { opacity: 0.55 },
  hint: {
    marginTop: SPACING.md,
    fontSize: 15,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.92)',
    textAlign: 'center',
    paddingHorizontal: SPACING.xl,
  },
});
