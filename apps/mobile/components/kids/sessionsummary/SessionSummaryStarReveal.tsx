import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
} from 'react-native-reanimated';
import { useEffect } from 'react';

interface SessionSummaryStarRevealProps {
  sessionStars: number;
}

function RevealStar({ index, filled, total }: { index: number; filled: boolean; total: number }) {
  const scale = useSharedValue(0);
  const glow = useSharedValue(0);

  useEffect(() => {
    if (filled) {
      scale.value = withDelay(
        index * 350,
        withSequence(
          withSpring(1.45, { damping: 6, stiffness: 180 }),
          withSpring(1, { damping: 10, stiffness: 120 }),
        ),
      );
      glow.value = withDelay(index * 350 + 100, withSpring(1, { damping: 12 }));
    }
  }, [filled]);

  const starStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: filled ? 1 : 0.35,
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glow.value * 0.6,
    transform: [{ scale: 0.8 + glow.value * 0.4 }],
  }));

  return (
    <View style={styles.starWrap}>
      {filled && <Animated.View style={[styles.glow, glowStyle]} />}
      <Animated.Text style={[styles.star, starStyle]}>{filled ? '⭐' : '☆'}</Animated.Text>
      {index === total - 1 && filled && (
        <Animated.Text style={[styles.burst, starStyle]}>✨</Animated.Text>
      )}
    </View>
  );
}

export function SessionSummaryStarReveal({ sessionStars }: SessionSummaryStarRevealProps) {
  const titleScale = useSharedValue(0.8);

  useEffect(() => {
    titleScale.value = withDelay(900, withSpring(1, { damping: 12 }));
  }, [sessionStars]);

  const titleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: titleScale.value }],
  }));

  return (
    <View style={styles.wrap}>
      <View style={styles.starsRow}>
        {[0, 1, 2].map((i) => (
          <RevealStar key={i} index={i} filled={sessionStars > i} total={3} />
        ))}
      </View>
      <Animated.Text style={[styles.title, titleStyle]}>
        {sessionStars >= 3 ? 'Mükemmel!' : sessionStars >= 2 ? 'Harika iş!' : 'Seans tamamlandı!'}
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', marginBottom: 8 },
  starsRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  starWrap: { alignItems: 'center', justifyContent: 'center', width: 72, height: 72 },
  glow: {
    position: 'absolute',
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FDE68A',
  },
  star: { fontSize: 52 },
  burst: { position: 'absolute', top: -4, right: -4, fontSize: 20 },
  title: { fontSize: 28, fontWeight: '900', color: '#fff', marginTop: 8, textShadowColor: 'rgba(0,0,0,0.2)', textShadowRadius: 8 },
});
