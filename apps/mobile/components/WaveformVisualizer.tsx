import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { AudioRecorder } from '../lib/audioRecorder';

interface WaveformVisualizerProps {
  metering: number | null;
  isActive: boolean;
  barCount?: number;
  color?: string;
}

export function WaveformVisualizer({
  metering,
  isActive,
  barCount = 24,
  color = '#7C3AED',
}: WaveformVisualizerProps) {
  const level = useSharedValue(0);

  useEffect(() => {
    const normalized = AudioRecorder.normalizeMeteringLevel(metering);
    level.value = withTiming(isActive ? Math.max(0.08, normalized) : 0.08, { duration: 80 });
  }, [metering, isActive, level]);

  return (
    <View className="flex-row items-end justify-center h-16 gap-1 px-2">
      {Array.from({ length: barCount }).map((_, index) => (
        <WaveBar key={index} index={index} level={level} color={color} isActive={isActive} />
      ))}
    </View>
  );
}

function WaveBar({
  index,
  level,
  color,
  isActive,
}: {
  index: number;
  level: Animated.SharedValue<number>;
  color: string;
  isActive: boolean;
}) {
  const phase = (index % 5) * 0.12 + 0.4;

  const style = useAnimatedStyle(() => ({
    height: Math.max(6, level.value * 56 * phase),
    opacity: isActive ? 0.85 + level.value * 0.15 : 0.35,
  }));

  return (
    <Animated.View
      style={[{ width: 4, borderRadius: 999, backgroundColor: color }, style]}
    />
  );
}
