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
import { SPACING, RADIUS } from '@logora/shared/design';

interface LostLetterAlphabetTreeProps {
  rescuedLetters: string[];
  incomingLetter?: string | null;
}

export function LostLetterAlphabetTree({ rescuedLetters, incomingLetter }: LostLetterAlphabetTreeProps) {
  const glow = useSharedValue(0.3);
  const pop = useSharedValue(1);

  useEffect(() => {
    glow.value = withRepeat(
      withSequence(withTiming(0.65, { duration: 1800 }), withTiming(0.25, { duration: 1800 })),
      -1,
      true
    );
  }, []);

  useEffect(() => {
    if (incomingLetter) {
      pop.value = withSequence(withSpring(1.12), withSpring(1));
    }
  }, [incomingLetter, rescuedLetters.length]);

  const glowStyle = useAnimatedStyle(() => ({ opacity: glow.value }));
  const treeStyle = useAnimatedStyle(() => ({ transform: [{ scale: pop.value }] }));

  return (
    <Animated.View style={[styles.wrap, treeStyle]}>
      <Animated.View style={[styles.glow, glowStyle]}>
        <LinearGradient colors={['#34D39933', 'transparent']} style={styles.glowGrad} />
      </Animated.View>

      <Text style={styles.label}>Alfabe Ağacı</Text>

      <View style={styles.treeRow}>
        <Text style={styles.trunk}>🌳</Text>
        <View style={styles.letterBranch}>
          {rescuedLetters.length === 0 ? (
            <Text style={styles.emptyHint}>Kurtarılan harfler burada büyür!</Text>
          ) : (
            rescuedLetters.map((letter, i) => (
              <LetterLeaf key={`${letter}-${i}`} letter={letter} index={i} isNew={incomingLetter === letter && i === rescuedLetters.length - 1} />
            ))
          )}
        </View>
      </View>
    </Animated.View>
  );
}

function LetterLeaf({ letter, index, isNew }: { letter: string; index: number; isNew: boolean }) {
  const scale = useSharedValue(isNew ? 0 : 1);

  useEffect(() => {
    if (isNew) {
      scale.value = withSpring(1, { damping: 8 });
    }
  }, [isNew]);

  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Animated.View style={[styles.leaf, { marginLeft: index > 0 ? 6 : 0 }, style]}>
      <LinearGradient colors={['#6EE7B7', '#10B981']} style={styles.leafGrad}>
        <Text style={styles.leafText}>{letter}</Text>
      </LinearGradient>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.sm,
    padding: SPACING.md,
    borderRadius: RADIUS.xl,
    backgroundColor: 'rgba(2,44,34,0.75)',
    borderWidth: 2,
    borderColor: '#34D39944',
    minHeight: 110,
  },
  glow: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
  },
  glowGrad: { flex: 1 },
  label: {
    fontSize: 10,
    fontWeight: '800',
    color: '#6EE7B7',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: SPACING.xs,
  },
  treeRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  trunk: { fontSize: 44 },
  letterBranch: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 4 },
  emptyHint: { fontSize: 12, fontWeight: '600', color: 'rgba(255,255,255,0.45)', fontStyle: 'italic' },
  leaf: { borderRadius: RADIUS.md, overflow: 'hidden' },
  leafGrad: { paddingHorizontal: 12, paddingVertical: 8, minWidth: 40, alignItems: 'center' },
  leafText: { fontSize: 20, fontWeight: '900', color: '#064E3B' },
});
