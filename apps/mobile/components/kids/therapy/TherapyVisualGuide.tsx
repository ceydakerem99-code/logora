import { View, Text, StyleSheet } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { useEffect } from 'react';
import { getVisualForText, MOUTH_SHAPE_HINTS } from '../../../lib/kids/therapy/visualSupport';
import { KIDS_THEME } from '../../../lib/kids/theme';

interface TherapyVisualGuideProps {
  text: string;
  visible: boolean;
  showMouthGuide?: boolean;
  showAnimatedPhoneme?: boolean;
  large?: boolean;
}

export function TherapyVisualGuide({
  text,
  visible,
  showMouthGuide = true,
  showAnimatedPhoneme = true,
  large = false,
}: TherapyVisualGuideProps) {
  const pulse = useSharedValue(1);

  useEffect(() => {
    if (visible && showAnimatedPhoneme) {
      pulse.value = withRepeat(
        withSequence(withTiming(1.15, { duration: 600 }), withTiming(1, { duration: 600 })),
        -1,
        true,
      );
    }
  }, [visible, text, showAnimatedPhoneme]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  if (!visible) return null;

  const visual = getVisualForText(text);
  const mouth = showMouthGuide ? visual.mouth : null;

  return (
    <View style={[styles.wrap, large && styles.wrapLarge]}>
      <Animated.Text style={[styles.phonemeEmoji, animStyle, large && styles.phonemeLarge]}>
        {visual.emoji}
      </Animated.Text>

      {mouth && (
        <View style={styles.mouthBox}>
          <Text style={styles.mouthEmoji}>{mouth.emoji}</Text>
          <View style={styles.mouthText}>
            <Text style={styles.mouthLabel}>{mouth.label}</Text>
            <Text style={styles.mouthTip}>{mouth.tip}</Text>
          </View>
        </View>
      )}

      <Text style={styles.displayText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 20,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 8,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: KIDS_THEME.magic,
  },
  wrapLarge: { padding: 24 },
  phonemeEmoji: { fontSize: 40, marginBottom: 8 },
  phonemeLarge: { fontSize: 56 },
  mouthBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F3FF',
    borderRadius: 14,
    padding: 10,
    marginBottom: 10,
    width: '100%',
  },
  mouthEmoji: { fontSize: 28, marginRight: 10 },
  mouthText: { flex: 1 },
  mouthLabel: { fontSize: 12, fontWeight: '700', color: KIDS_THEME.ink },
  mouthTip: { fontSize: 11, color: KIDS_THEME.inkSoft, marginTop: 2 },
  displayText: { fontSize: 22, fontWeight: 'bold', color: KIDS_THEME.magic, textAlign: 'center' },
});
