import { useEffect, useState, useRef } from 'react';
import { View, Pressable } from 'react-native';
import Animated, {
  useSharedValue, useAnimatedStyle, withTiming, Easing, cancelAnimation,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { SP, RADIUS } from '../../lib/adult/theme';
import { useAdultTheme } from './AdultThemeProvider';
import { AdultText } from './AdultTypography';

type Phase = 'inhale' | 'hold' | 'exhale';

const PHASES: { phase: Phase; label: string; durationMs: number; scale: number }[] = [
  { phase: 'inhale', label: 'Nefes Al', durationMs: 4000, scale: 1.4 },
  { phase: 'hold', label: 'Tut', durationMs: 4000, scale: 1.4 },
  { phase: 'exhale', label: 'Ver', durationMs: 5000, scale: 1 },
];

interface Props {
  running: boolean;
  onStop?: () => void;
  fullscreen?: boolean;
  preview?: boolean;
  compact?: boolean;
}

export function BreathingGuide({ running, onStop, fullscreen, preview, compact }: Props) {
  const theme = useAdultTheme();
  const [phaseIndex, setPhaseIndex] = useState(0);
  const scale = useSharedValue(1);
  const pulse = useSharedValue(0.6);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const current = PHASES[phaseIndex % PHASES.length];
  const size = fullscreen ? 280 : compact ? 160 : preview ? 200 : 200;

  useEffect(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    if (!running) {
      cancelAnimation(scale);
      cancelAnimation(pulse);
      scale.value = withTiming(1, { duration: 500 });
      pulse.value = withTiming(0.6, { duration: 500 });
      setPhaseIndex(0);
      return;
    }

    let cancelled = false;
    let idx = 0;

    const runCycle = () => {
      if (cancelled) return;
      const p = PHASES[idx % PHASES.length];
      setPhaseIndex(idx % PHASES.length);

      if (p.phase === 'hold') {
        scale.value = p.scale;
      } else {
        scale.value = withTiming(p.scale, {
          duration: p.durationMs,
          easing: Easing.inOut(Easing.sin),
        });
      }
      pulse.value = withTiming(p.phase === 'exhale' ? 0.5 : 0.85, { duration: p.durationMs });

      timeoutRef.current = setTimeout(() => {
        idx += 1;
        runCycle();
      }, p.durationMs);
    };

    runCycle();

    return () => {
      cancelled = true;
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      cancelAnimation(scale);
      cancelAnimation(pulse);
    };
  }, [running, scale, pulse]);

  const circleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: pulse.value,
    transform: [{ scale: scale.value * 1.08 }],
  }));

  return (
    <View style={{
      alignItems: 'center',
      paddingVertical: fullscreen ? SP.xl : compact ? SP.sm : SP.lg,
      flex: fullscreen ? 1 : undefined,
      justifyContent: 'center',
    }}>
      <View style={{ alignItems: 'center', justifyContent: 'center' }}>
        <Animated.View style={[{ position: 'absolute' }, glowStyle]}>
          <View style={{
            width: size * 1.1, height: size * 1.1, borderRadius: size * 0.55,
            backgroundColor: theme.secondary + '30',
          }} />
        </Animated.View>

        <Animated.View style={circleStyle}>
          <LinearGradient
            colors={[theme.secondaryMuted, theme.primaryMuted, theme.accentMuted]}
            start={{ x: 0.1, y: 0 }}
            end={{ x: 0.9, y: 1 }}
            style={{
              width: size, height: size, borderRadius: size / 2,
              alignItems: 'center', justifyContent: 'center',
            }}
          >
            <View style={{
              width: size * 0.52, height: size * 0.52, borderRadius: size * 0.26,
              backgroundColor: theme.surface + 'F0',
              alignItems: 'center', justifyContent: 'center',
              borderWidth: 1,
              borderColor: theme.border,
            }}>
              <AdultText variant="h2" color="primary">
                {running ? current.label : 'Hazır'}
              </AdultText>
              {running && (
                <AdultText variant="caption" color="muted" style={{ marginTop: SP.xs }}>
                  {current.phase === 'inhale' ? 'Al' : current.phase === 'hold' ? 'Tut' : 'Ver'}
                </AdultText>
              )}
            </View>
          </LinearGradient>
        </Animated.View>
      </View>

      <AdultText variant="caption" color="muted" style={{ marginTop: SP.lg, textAlign: 'center', maxWidth: 300 }}>
        {running ? 'Omuzlarınızı gevşetin. Yavaş ve derin nefes alın.' : 'Sakin bir ortamda başlayın'}
      </AdultText>

      {onStop && running && (
        <Pressable
          onPress={onStop}
          style={{
            marginTop: SP.lg,
            paddingHorizontal: SP.lg,
            paddingVertical: SP.sm,
            borderRadius: RADIUS.lg,
            backgroundColor: theme.surface,
            borderWidth: 1,
            borderColor: theme.border,
          }}
        >
          <AdultText variant="bodyMedium" color="danger">Durdur</AdultText>
        </Pressable>
      )}
    </View>
  );
}
