import { useLocalSearchParams, useRouter } from 'expo-router';
import { SessionSummaryScreen, parseSessionSummaryParams, buildDefaultRewards } from '../../components/kids/sessionsummary';
import { useChildStore } from '../../stores/childStore';
import { useMascotStore } from '../../stores/mascotStore';
import type { MascotType } from '@logora/shared/types/database';

export default function SessionSummaryRoute() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const data = parseSessionSummaryParams(params);
  const { activeChild } = useChildStore();
  const { equipped } = useMascotStore();

  const mascot = (activeChild?.mascot as MascotType) ?? 'lion';
  const rewards = data.rewards.length > 0
    ? data.rewards
    : buildDefaultRewards(data.coinsEarned, data.xpEarned, data.sessionStars);

  const returnTo = Array.isArray(params.returnTo) ? params.returnTo[0] : params.returnTo;

  return (
    <SessionSummaryScreen
      gameTitle={data.gameTitle}
      sessionStars={data.sessionStars}
      pronunciationScore={data.pronunciationScore}
      fluencyScore={data.fluencyScore}
      coinsEarned={data.coinsEarned}
      xpEarned={data.xpEarned}
      rewards={rewards}
      mascot={mascot}
      accessories={equipped}
      onReplay={() => {
        if (returnTo) router.replace(returnTo as any);
        else router.back();
      }}
      onContinue={() => router.back()}
      onGoHome={() => router.replace('/(child)/home')}
    />
  );
}
