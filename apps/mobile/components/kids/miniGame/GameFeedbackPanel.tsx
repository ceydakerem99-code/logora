import { View, Text } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { KIDS_THEME } from '../../../lib/kids/theme';

interface GameFeedbackPanelProps {
  score: number | null;
  starsThisRound: number;
  roundIndex: number;
  totalRounds: number;
  sessionProgress: number;
  passed: boolean;
  retries: number;
  maxRetries: number;
}

function StarIcon({ filled }: { filled: boolean }) {
  return <Text style={{ fontSize: 18 }}>{filled ? '⭐' : '☆'}</Text>;
}

export function GameFeedbackPanel({
  score,
  starsThisRound,
  roundIndex,
  totalRounds,
  sessionProgress,
  passed,
  retries,
  maxRetries,
}: GameFeedbackPanelProps) {
  return (
    <Animated.View entering={FadeIn.duration(200)} style={{ marginHorizontal: 16, marginBottom: 8 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
        <Text style={{ fontSize: 11, color: 'rgba(255,255,255,0.85)', fontWeight: '600' }}>
          Tur {roundIndex + 1}/{totalRounds}
        </Text>
        <View style={{ flexDirection: 'row' }}>
          {[1, 2, 3].map((s) => (
            <StarIcon key={s} filled={starsThisRound >= s} />
          ))}
        </View>
      </View>

      <View style={{ height: 8, backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: 4, overflow: 'hidden' }}>
        <View
          style={{
            width: `${Math.min(sessionProgress * 100, 100)}%`,
            height: '100%',
            backgroundColor: '#fff',
            borderRadius: 4,
          }}
        />
      </View>

      {score != null && (
        <View
          style={{
            marginTop: 8,
            borderRadius: 14,
            paddingVertical: 8,
            paddingHorizontal: 12,
            backgroundColor: passed ? 'rgba(52,211,153,0.9)' : 'rgba(248,113,113,0.85)',
          }}
        >
          <Text style={{ textAlign: 'center', color: '#fff', fontWeight: '700', fontSize: 13 }}>
            Telaffuz: {score}/100 {passed ? '✓' : retries > 0 ? `· Deneme ${retries}/${maxRetries}` : ''}
          </Text>
        </View>
      )}
    </Animated.View>
  );
}
