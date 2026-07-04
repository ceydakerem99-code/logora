import { useEffect, useMemo } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useChildStore } from '../../../stores/childStore';
import { useKidsProgressStore } from '../../../stores/kidsProgressStore';
import { useRewardStore } from '../../../stores/rewardStore';
import { useMascotStore } from '../../../stores/mascotStore';
import { useVoiceHistoryStore } from '../../../stores/voiceHistoryStore';
import { STORY_WORLD_ORDER } from '../../../lib/kids/worlds';
import { MASCOT_PERSONALITIES } from '../../../lib/kids/mascot/config';
import type { MascotType } from '@logora/shared/types/database';
import { KidsProfileBackground } from './KidsProfileBackground';
import { KidsProfileHeader } from './KidsProfileHeader';
import { KidsProfileProgress } from './KidsProfileProgress';
import { KidsProfileBadges } from './KidsProfileBadges';
import { KidsProfileWorldTimeline } from './KidsProfileWorldTimeline';
import { KidsProfileVoiceHistory } from './KidsProfileVoiceHistory';
import { KidsProfileMascotPreview } from './KidsProfileMascotPreview';
import { KidsProfileSettings } from './KidsProfileSettings';
import { ChildModeParentExitBanner, ChildModeSettingsRows } from '../../../components/ChildModeActions';
import { computeXpProgress, buildWorldTimeline, getDisplayBadges } from './profileUtils';

export function KidsProfileScreen() {
  const router = useRouter();
  const { activeChild } = useChildStore();
  const { crystals, completedWorlds, unlockedWorlds } = useKidsProgressStore();
  const { loadForChild: loadRewards, unlockedBadges, stats } = useRewardStore();
  const { equipped, loadForChild: loadMascot } = useMascotStore();
  const { loadForChild: loadVoice, getLatest } = useVoiceHistoryStore();

  const child = activeChild;
  const mascot = (child?.mascot as MascotType) ?? 'lion';
  const level = child?.level ?? 1;
  const xp = child?.xp ?? 0;
  const coins = child?.coins ?? 0;
  const age = child?.age ?? 7;
  const name = child?.full_name ?? 'Kaşif';
  const mascotEmoji = MASCOT_PERSONALITIES[mascot]?.emoji ?? '🦁';

  const { progress: xpProgress, nextThreshold } = useMemo(() => computeXpProgress(level, xp), [level, xp]);
  const worldTimeline = useMemo(
    () => buildWorldTimeline(completedWorlds, unlockedWorlds),
    [completedWorlds, unlockedWorlds]
  );
  const badges = useMemo(() => getDisplayBadges(unlockedBadges), [unlockedBadges]);
  const voiceEntries = child ? getLatest(child.id, 5) : [];

  useEffect(() => {
    if (child?.id) {
      loadRewards(child.id);
      loadMascot(child.id, level, mascot);
      loadVoice(child.id);
    }
  }, [child?.id, level, mascot]);

  return (
    <View style={styles.root}>
      <KidsProfileBackground />

      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <View style={styles.parentExitWrap}>
            <ChildModeParentExitBanner />
          </View>
          <KidsProfileHeader name={name} age={age} streak={stats.currentStreak} mascotEmoji={mascotEmoji} />

          <KidsProfileProgress
            level={level}
            xp={xp}
            xpProgress={xpProgress}
            nextThreshold={nextThreshold}
            coins={coins}
            crystals={crystals}
            worldsCompleted={completedWorlds.length}
            totalWorlds={STORY_WORLD_ORDER.length}
          />

          <KidsProfileBadges badges={badges} />

          <KidsProfileWorldTimeline items={worldTimeline} />

          <KidsProfileVoiceHistory
            entries={voiceEntries}
            onSeeAll={() => router.push('/(child)/voice-archive')}
          />

          <KidsProfileMascotPreview
            mascot={mascot}
            equipped={equipped}
            onCustomize={() => router.push('/(child)/mascot-customize')}
          />

          <KidsProfileSettings onOpenNotifications={() => router.push('/(child)/notifications')} />

          <View style={styles.settingsRows}>
            <ChildModeSettingsRows />
          </View>

          <View style={styles.bottomPad} />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#EDE9FE' },
  safe: { flex: 1 },
  scroll: { paddingBottom: 24 },
  parentExitWrap: { marginHorizontal: 16, marginTop: 8 },
  settingsRows: {
    marginHorizontal: 16,
    marginTop: 8,
    backgroundColor: '#FFFFFFEE',
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  bottomPad: { height: 48 },
});
