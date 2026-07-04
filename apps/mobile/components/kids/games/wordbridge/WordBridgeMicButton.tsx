import { useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { BouncePressable } from '../../home/BouncePressable';
import { SPACING } from '@logora/shared/design';

interface WordBridgeMicButtonProps {
  isRecording: boolean;
  isAnalyzing: boolean;
  onPress: () => void;
}

export function WordBridgeMicButton({ isRecording, isAnalyzing, onPress }: WordBridgeMicButtonProps) {
  const pulse = useSharedValue(1);

  useEffect(() => {
    if (isRecording) {
      pulse.value = withRepeat(
        withSequence(withTiming(1.25, { duration: 550 }), withTiming(1, { duration: 550 })),
        -1,
        true
      );
    } else {
      pulse.value = withSpring(1);
    }
  }, [isRecording]);

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
    opacity: isRecording ? 0.45 : 0.2,
  }));

  const colors: [string, string] = isRecording
    ? ['#EF4444', '#DC2626']
    : isAnalyzing
      ? ['#64748B', '#475569']
      : ['#EC4899', '#DB2777'];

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
        {isAnalyzing ? 'Köprü parçan oluşturuluyor...' : isRecording ? 'Eksik kelimeyi söyle!' : 'Mikrofona dokun ve kelimeyi söyle'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingBottom: SPACING.xl },
  ring: {
    position: 'absolute',
    width: 130,
    height: 130,
    borderRadius: 65,
    borderWidth: 3,
    borderColor: '#FFD93D',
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
    shadowColor: '#EC4899',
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
