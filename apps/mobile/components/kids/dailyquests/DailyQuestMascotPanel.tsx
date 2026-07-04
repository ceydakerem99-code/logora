import { View, Text, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { useEffect } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import type { MascotType } from '@logora/shared/types/database';
import type { MascotState, EquippedAccessories } from '../../../lib/kids/mascot';
import { MascotCharacter } from '../mascot/MascotCharacter';
import { CHILD_UI } from '../ui/ChildDesignSystem';

interface DailyQuestMascotPanelProps {
  mascot: MascotType;
  state: MascotState;
  message: string;
  accessories?: EquippedAccessories;
  completedCount: number;
  totalCount: number;
}

export function DailyQuestMascotPanel({
  mascot,
  state,
  message,
  accessories,
  completedCount,
  totalCount,
}: DailyQuestMascotPanelProps) {
  const pulse = useSharedValue(1);

  useEffect(() => {
    pulse.value = withRepeat(
      withSequence(withTiming(1.04, { duration: 900 }), withTiming(1, { duration: 900 })),
      -1,
      true,
    );
  }, [state]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  return (
    <View style={styles.wrap}>
      <Animated.View style={[styles.mascotCol, pulseStyle]}>
        <MascotCharacter type={mascot} state={state} size="lg" accessories={accessories} />
      </Animated.View>
      <View style={styles.bubble}>
        <Text style={styles.progressChip}>
          {completedCount}/{totalCount} görev tamamlandı
        </Text>
        <Text style={styles.message}>{message}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginHorizontal: 20,
    marginBottom: 20,
    gap: 10,
  },
  mascotCol: { marginBottom: 4 },
  bubble: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 20,
    borderBottomLeftRadius: 6,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E8EAF6',
    ...CHILD_UI.cardShadow,
  },
  progressChip: {
    alignSelf: 'flex-start',
    backgroundColor: CHILD_UI.purpleLight,
    color: CHILD_UI.purple,
    fontSize: 10,
    fontWeight: '800',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 6,
  },
  message: { fontSize: 14, fontWeight: '600', color: CHILD_UI.text, lineHeight: 20 },
});
