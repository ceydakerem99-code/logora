import { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { SPACING, RADIUS, SHADOW } from '@logora/shared/design';

export type BookState = 'idle' | 'recording' | 'glow' | 'shake';

interface StoryKeeperMagicBookProps {
  before: string;
  after: string;
  filledWord?: string;
  bookState: BookState;
}

export function StoryKeeperMagicBook({ before, after, filledWord, bookState }: StoryKeeperMagicBookProps) {
  const glow = useSharedValue(0.35);
  const shakeX = useSharedValue(0);
  const scale = useSharedValue(1);

  useEffect(() => {
    if (bookState === 'glow') {
      shakeX.value = 0;
      glow.value = withRepeat(
        withSequence(withTiming(1, { duration: 450 }), withTiming(0.65, { duration: 450 })),
        -1,
        true
      );
      scale.value = withSpring(1.02);
      return;
    }
    if (bookState === 'shake') {
      shakeX.value = withRepeat(
        withSequence(withTiming(-12, { duration: 45 }), withTiming(12, { duration: 45 })),
        8,
        true
      );
      glow.value = withTiming(0.2, { duration: 200 });
      setTimeout(() => {
        shakeX.value = withSpring(0);
        glow.value = withSpring(0.35);
      }, 650);
      return;
    }
    if (bookState === 'recording') {
      glow.value = withRepeat(
        withSequence(withTiming(0.7, { duration: 400 }), withTiming(0.4, { duration: 400 })),
        -1,
        true
      );
      return;
    }
    glow.value = withSpring(0.35);
    scale.value = withSpring(1);
    shakeX.value = withSpring(0);
  }, [bookState]);

  const bookAnim = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeX.value }, { scale: scale.value }],
  }));

  const auraAnim = useAnimatedStyle(() => ({
    opacity: glow.value * 0.85,
    transform: [{ scale: 0.95 + glow.value * 0.12 }],
  }));

  return (
    <View style={styles.wrap}>
      <Animated.View style={[styles.aura, auraAnim]} />
      <Animated.View style={[styles.bookOuter, bookAnim, SHADOW.card]}>
        <LinearGradient colors={['#4C1D95', '#6D28D9', '#7C3AED']} style={styles.cover}>
          <Text style={styles.coverTitle}>Sihirli Kütüphane</Text>
          <Text style={styles.coverEmoji}>📖</Text>
        </LinearGradient>

        <View style={styles.pages}>
          <LinearGradient colors={['#FFFBEB', '#FEF3C7', '#FFFBEB']} style={styles.page}>
            <Text style={styles.pageLabel}>Hikâye Sayfası</Text>
            <View style={styles.textRow}>
              <Text style={styles.storyText}>{before}</Text>
              <View style={[styles.blank, filledWord ? styles.blankFilled : styles.blankEmpty, bookState === 'recording' && styles.blankActive]}>
                <Text style={[styles.blankText, filledWord && styles.filledText]}>{filledWord ?? '___'}</Text>
              </View>
              <Text style={styles.storyText}>{after}</Text>
            </View>
            {bookState === 'glow' && <Text style={styles.sparkRow}>✨ 📖 ✨</Text>}
          </LinearGradient>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingHorizontal: SPACING.lg, marginVertical: SPACING.lg },
  aura: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: '#FFD93D33',
    top: 20,
  },
  bookOuter: {
    width: '100%',
    maxWidth: 340,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    borderWidth: 4,
    borderColor: '#A78BFA',
  },
  cover: { paddingVertical: SPACING.md, alignItems: 'center' },
  coverTitle: { fontSize: 14, fontWeight: '900', color: '#FFD93D', letterSpacing: 1 },
  coverEmoji: { fontSize: 28, marginTop: 4 },
  pages: { backgroundColor: '#5B21B6', padding: SPACING.sm },
  page: {
    borderRadius: RADIUS.md,
    padding: SPACING.xl,
    minHeight: 160,
    borderWidth: 2,
    borderColor: '#E9D5FF',
  },
  pageLabel: { fontSize: 10, fontWeight: '800', color: '#7C3AED', textTransform: 'uppercase', marginBottom: SPACING.lg, textAlign: 'center' },
  textRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center' },
  storyText: { fontSize: 20, fontWeight: '700', color: '#1F2937', lineHeight: 30 },
  blank: {
    minWidth: 72,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: RADIUS.sm,
    marginHorizontal: 4,
    alignItems: 'center',
  },
  blankEmpty: {
    backgroundColor: '#FFD93D44',
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#8B5CF6',
  },
  blankFilled: { backgroundColor: '#A78BFA', borderWidth: 2, borderColor: '#7C3AED' },
  blankActive: { backgroundColor: '#FFD93D66' },
  blankText: { fontSize: 18, fontWeight: '900', color: '#6D28D9' },
  filledText: { color: '#fff' },
  sparkRow: { fontSize: 22, textAlign: 'center', marginTop: SPACING.lg },
});
