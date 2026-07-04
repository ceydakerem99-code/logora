import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { MascotType } from '@logora/shared/types/database';
import type { EquippedAccessories } from '../../../lib/kids/mascot';
import type { RewardGrant } from '../../../lib/kids/rewards/types';
import { SessionSummaryBackground } from './SessionSummaryBackground';
import { SessionSummaryStarReveal } from './SessionSummaryStarReveal';
import { SessionSummaryMascot } from './SessionSummaryMascot';
import { SessionSummaryStats } from './SessionSummaryStats';
import { SessionSummaryActions } from './SessionSummaryActions';
import { getCelebrationMessage } from './sessionSummaryUtils';

export interface SessionSummaryScreenProps {
  gameTitle: string;
  sessionStars: number;
  pronunciationScore: number;
  fluencyScore: number;
  coinsEarned: number;
  xpEarned: number;
  rewards?: RewardGrant[];
  mascot?: MascotType;
  accessories?: EquippedAccessories;
  onReplay?: () => void;
  onContinue: () => void;
  onGoHome?: () => void;
}

export function SessionSummaryScreen({
  gameTitle,
  sessionStars,
  pronunciationScore,
  fluencyScore,
  coinsEarned,
  xpEarned,
  rewards = [],
  mascot = 'lion',
  accessories,
  onReplay,
  onContinue,
  onGoHome,
}: SessionSummaryScreenProps) {
  const message = getCelebrationMessage(sessionStars);

  return (
    <View style={styles.root}>
      <SessionSummaryBackground />

      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <Text style={styles.gameTitle}>{gameTitle}</Text>

          <SessionSummaryStarReveal sessionStars={sessionStars} />
          <SessionSummaryMascot
            mascot={mascot}
            message={message}
            sessionStars={sessionStars}
            accessories={accessories}
          />
          <SessionSummaryStats
            pronunciationScore={pronunciationScore}
            fluencyScore={fluencyScore}
            coinsEarned={coinsEarned}
            xpEarned={xpEarned}
            rewards={rewards}
          />
          <SessionSummaryActions
            onContinue={onContinue}
            onReplay={onReplay ?? onContinue}
            onGoHome={onGoHome ?? onContinue}
          />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  safe: { flex: 1 },
  scroll: { paddingBottom: 24 },
  gameTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
    marginTop: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
});
