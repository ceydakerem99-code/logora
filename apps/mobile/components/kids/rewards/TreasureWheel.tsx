import { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
  runOnJS,
} from 'react-native-reanimated';
import { KIDS_THEME, STORYBOOK_SHADOW } from '../../../lib/kids/theme';

const SEGMENTS = ['💰 20', '⭐ Çıkartma', '💰 50', '🎁 Aksesuar', '💰 30', '⚡ Deneyim', '💰 15', '🎨 Boyama'];

interface TreasureWheelProps {
  onSpinComplete: (index: number) => void;
  disabled?: boolean;
}

export function TreasureWheel({ onSpinComplete, disabled }: TreasureWheelProps) {
  const [spinning, setSpinning] = useState(false);
  const rotation = useSharedValue(0);

  const spin = () => {
    if (spinning || disabled) return;
    setSpinning(true);
    const segmentAngle = 360 / SEGMENTS.length;
    const targetIndex = Math.floor(Math.random() * SEGMENTS.length);
    const extraRotations = 4 + Math.floor(Math.random() * 3);
    const targetDeg = extraRotations * 360 + (SEGMENTS.length - targetIndex) * segmentAngle;

    rotation.value = withTiming(rotation.value + targetDeg, {
      duration: 3500,
      easing: Easing.out(Easing.cubic),
    }, (finished) => {
      if (finished) runOnJS(finishSpin)(targetIndex);
    });
  };

  const finishSpin = (index: number) => {
    setSpinning(false);
    onSpinComplete(index);
  };

  const wheelStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>🎡 Hazine Çarkı</Text>
      <Text style={styles.sub}>Günde 1 ücretsiz çevirme — 50 jeton</Text>
      <View style={styles.wheelOuter}>
        <Text style={styles.pointer}>▼</Text>
        <Animated.View style={[styles.wheel, wheelStyle, STORYBOOK_SHADOW.card]}>
          {SEGMENTS.map((seg, i) => (
            <View
              key={i}
              style={[
                styles.segment,
                {
                  transform: [{ rotate: `${(360 / SEGMENTS.length) * i}deg` }],
                  backgroundColor: i % 2 === 0 ? '#FDE68A' : '#FEF3C7',
                },
              ]}
            >
              <Text style={styles.segText}>{seg}</Text>
            </View>
          ))}
          <View style={styles.center}>
            <Text style={{ fontSize: 24 }}>🎡</Text>
          </View>
        </Animated.View>
      </View>
      <Pressable
        onPress={spin}
        disabled={spinning || disabled}
        style={[styles.spinBtn, (spinning || disabled) && { opacity: 0.5 }]}
      >
        <Text style={styles.spinText}>{spinning ? 'Dönüyor...' : 'Çevir! (50💰)'}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingVertical: 16 },
  label: { fontSize: 18, fontWeight: 'bold', color: KIDS_THEME.ink },
  sub: { fontSize: 11, color: KIDS_THEME.inkSoft, marginBottom: 12 },
  wheelOuter: { alignItems: 'center', marginBottom: 16 },
  pointer: { fontSize: 24, color: KIDS_THEME.gold, marginBottom: -8, zIndex: 2 },
  wheel: {
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: KIDS_THEME.paper,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: KIDS_THEME.gold,
    overflow: 'hidden',
  },
  segment: {
    position: 'absolute',
    width: '50%',
    height: '50%',
    left: '50%',
    top: 0,
    transformOrigin: 'left bottom',
    alignItems: 'center',
    paddingTop: 20,
  },
  segText: { fontSize: 10, fontWeight: '700', color: KIDS_THEME.ink },
  center: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 3,
    borderWidth: 2,
    borderColor: KIDS_THEME.gold,
  },
  spinBtn: {
    backgroundColor: KIDS_THEME.magic,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 32,
  },
  spinText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
});
