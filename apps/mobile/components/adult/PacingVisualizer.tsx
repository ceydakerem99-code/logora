import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withTiming, Easing } from 'react-native-reanimated';
import { SP } from '../../lib/adult/theme';
import { useAdultTheme } from './AdultThemeProvider';
import { AdultText } from './AdultTypography';

const PACE_WORDS = ['Yavaş', 've', 'net', 'konuş', '·', 'Her', 'hece', 'eşit', 'sürede'];

interface Props {
  running: boolean;
  wpm?: number;
}

export function PacingVisualizer({ running, wpm = 120 }: Props) {
  const theme = useAdultTheme();
  const [wordIndex, setWordIndex] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pulse = useSharedValue(1);

  const msPerWord = Math.round(60000 / wpm);

  useEffect(() => {
    if (!running) {
      if (timerRef.current) clearInterval(timerRef.current);
      pulse.value = withTiming(1);
      setWordIndex(0);
      return;
    }

    pulse.value = withRepeat(
      withTiming(1.08, { duration: msPerWord / 2, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    );

    timerRef.current = setInterval(() => {
      setWordIndex((i) => (i + 1) % PACE_WORDS.length);
    }, msPerWord);

    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [running, msPerWord]);

  const barStyle = useAnimatedStyle(() => ({
    transform: [{ scaleX: pulse.value }],
  }));

  return (
    <View style={{ alignItems: 'center', padding: SP.lg, flex: 1, justifyContent: 'center' }}>
      <AdultText variant="label" color="muted" style={{ marginBottom: SP.md }}>TEMPO · {wpm} kelime/dk</AdultText>
      <Animated.View style={[barStyle, {
        width: '70%', height: 4, borderRadius: 2,
        backgroundColor: theme.secondary, marginBottom: SP.xl,
      }]} />
      <AdultText variant="h1" color={running ? 'primary' : 'default'} style={{ textAlign: 'center' }}>
        {PACE_WORDS[wordIndex]}
      </AdultText>
      <AdultText variant="caption" color="muted" style={{ marginTop: SP.md, textAlign: 'center' }}>
        Vurgulu kelimeye uygun tempoda konuşun
      </AdultText>
    </View>
  );
}
