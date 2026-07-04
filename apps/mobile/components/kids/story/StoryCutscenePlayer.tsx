import { useState, useEffect } from 'react';
import { View, Text, Modal, Pressable, StyleSheet } from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  ZoomIn,
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import type { MascotType } from '@logora/shared/types/database';
import type { StoryCutscene } from '../../../lib/kids/story/types';
import { getWorld, type WorldId } from '../../../lib/kids/worlds';
import { KIDS_THEME, STORYBOOK_SHADOW } from '../../../lib/kids/theme';
import { MascotCharacter } from '../mascot/MascotCharacter';

interface StoryCutscenePlayerProps {
  visible: boolean;
  cutscene: StoryCutscene | null;
  mascot?: MascotType;
  onComplete: () => void;
  onSkip?: () => void;
}

export function StoryCutscenePlayer({
  visible,
  cutscene,
  mascot = 'panda',
  onComplete,
  onSkip,
}: StoryCutscenePlayerProps) {
  const [slideIndex, setSlideIndex] = useState(0);
  const pulse = useSharedValue(1);

  useEffect(() => {
    if (visible && cutscene) {
      setSlideIndex(0);
      pulse.value = withRepeat(
        withSequence(withTiming(1.08, { duration: 800 }), withTiming(1, { duration: 800 })),
        -1,
        true,
      );
    }
  }, [visible, cutscene?.id]);

  const emojiStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  if (!cutscene || !visible) return null;

  const slide = cutscene.slides[slideIndex];
  const isLast = slideIndex >= cutscene.slides.length - 1;
  const world = cutscene.worldId ? getWorld(cutscene.worldId) : null;
  const colors = world ? [world.skyColors[0], world.skyColors[1]] : [KIDS_THEME.magic, '#8B5CF6'];

  const advance = () => {
    if (isLast) {
      onComplete();
    } else {
      setSlideIndex((i) => i + 1);
    }
  };

  return (
    <Modal visible transparent animationType="fade">
      <View style={styles.overlay}>
        <Animated.View entering={ZoomIn.duration(400)} style={styles.cardWrap}>
          <LinearGradient colors={colors as [string, string]} style={[styles.card, STORYBOOK_SHADOW.float]}>
            <Text style={styles.chapterLabel}>{cutscene.title}</Text>

            <Animated.Text style={[styles.emoji, emojiStyle]}>{slide.emoji}</Animated.Text>

            <Animated.View entering={FadeIn.duration(300)} key={slideIndex}>
              <Text style={styles.narrative}>{slide.text}</Text>
            </Animated.View>

            {slide.mascotLine && (
              <View style={styles.mascotRow}>
                <MascotCharacter type={mascot} state="guiding" size="sm" showShadow={false} />
                <View style={styles.bubble}>
                  <Text style={styles.mascotText}>{slide.mascotLine}</Text>
                </View>
              </View>
            )}

            <View style={styles.dots}>
              {cutscene.slides.map((_, i) => (
                <View key={i} style={[styles.dot, i === slideIndex && styles.dotActive]} />
              ))}
            </View>

            <View style={styles.actions}>
              {onSkip && (
                <Pressable onPress={onSkip} style={styles.skipBtn}>
                  <Text style={styles.skipText}>Atla</Text>
                </Pressable>
              )}
              <Pressable onPress={advance} style={styles.continueBtn}>
                <Text style={styles.continueText}>{isLast ? 'Devam!' : 'İleri →'}</Text>
              </Pressable>
            </View>
          </LinearGradient>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', padding: 20 },
  cardWrap: { width: '100%' },
  card: { borderRadius: 28, padding: 24, alignItems: 'center', minHeight: 340 },
  chapterLabel: { color: 'rgba(255,255,255,0.85)', fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 },
  emoji: { fontSize: 64, marginVertical: 12 },
  narrative: { color: '#fff', fontSize: 16, lineHeight: 24, textAlign: 'center', paddingHorizontal: 8 },
  mascotRow: { flexDirection: 'row', alignItems: 'flex-end', marginTop: 16, width: '100%' },
  bubble: { flex: 1, backgroundColor: 'rgba(255,255,255,0.92)', borderRadius: 16, padding: 10, marginLeft: 8 },
  mascotText: { fontSize: 13, color: KIDS_THEME.ink, fontWeight: '600' },
  dots: { flexDirection: 'row', marginTop: 16, gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.35)' },
  dotActive: { backgroundColor: '#fff', width: 20 },
  actions: { flexDirection: 'row', marginTop: 20, gap: 12, alignItems: 'center' },
  skipBtn: { paddingVertical: 12, paddingHorizontal: 16 },
  skipText: { color: 'rgba(255,255,255,0.7)', fontSize: 13 },
  continueBtn: { backgroundColor: '#fff', borderRadius: 14, paddingVertical: 14, paddingHorizontal: 28 },
  continueText: { color: KIDS_THEME.magic, fontWeight: 'bold', fontSize: 15 },
});
