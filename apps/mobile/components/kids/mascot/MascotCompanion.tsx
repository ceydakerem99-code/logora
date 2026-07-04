import { View, Text, Pressable, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withDelay,
  runOnJS,
} from 'react-native-reanimated';
import { useEffect } from 'react';
import { MASCOT_LABELS } from '@logora/shared/constants';
import type { MascotType } from '@logora/shared/types/database';
import type { WorldId } from '../../../lib/kids/worlds';
import { KIDS_THEME, STORYBOOK_SHADOW } from '../../../lib/kids/theme';
import { getMascotPersonality, type MascotState, type EquippedAccessories } from '../../../lib/kids/mascot';
import { MascotCharacter } from './MascotCharacter';

interface MascotCompanionProps {
  mascot: MascotType;
  message: string;
  state?: MascotState;
  worldId?: WorldId;
  exampleText?: string;
  onExamplePress?: () => void;
  accessories?: EquippedAccessories;
  entering?: boolean;
  exiting?: boolean;
  onExitComplete?: () => void;
  compact?: boolean;
}

/** Full mascot companion: animated character + speech bubble */
export function MascotCompanion({
  mascot,
  message,
  state = 'idle',
  exampleText,
  onExamplePress,
  accessories,
  entering = true,
  exiting = false,
  onExitComplete,
  compact = false,
}: MascotCompanionProps) {
  const personality = getMascotPersonality(mascot);
  const translateX = useSharedValue(entering ? -220 : 0);
  const opacity = useSharedValue(entering ? 0 : 1);

  useEffect(() => {
    if (entering && !exiting) {
      translateX.value = withSpring(0, { damping: 14, stiffness: 90 });
      opacity.value = withTiming(1, { duration: 400 });
    }
  }, [entering, exiting]);

  useEffect(() => {
    if (exiting) {
      translateX.value = withTiming(220, { duration: 500 }, (finished) => {
        if (finished && onExitComplete) runOnJS(onExitComplete)();
      });
      opacity.value = withDelay(200, withTiming(0, { duration: 300 }));
    }
  }, [exiting]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View style={[styles.row, animStyle, compact && styles.compact]}>
      <MascotCharacter
        type={mascot}
        state={state}
        size={compact ? 'sm' : 'md'}
        accessories={accessories}
      />
      <View style={styles.bubbleWrap}>
        <View style={[styles.bubble, STORYBOOK_SHADOW.card]}>
          <Text style={[styles.name, { color: personality.accentColor }]}>
            {MASCOT_LABELS[mascot]}
          </Text>
          <Text style={styles.message}>{message}</Text>
          {exampleText && (
            <Pressable
              onPress={onExamplePress}
              style={[styles.exampleBtn, { backgroundColor: personality.accentColor + '18' }]}
            >
              <Text style={[styles.exampleText, { color: personality.accentColor }]}>
                👄 Doğru örnek: {exampleText}
              </Text>
            </Pressable>
          )}
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  compact: { marginBottom: 6 },
  bubbleWrap: { flex: 1, marginLeft: 8 },
  bubble: {
    backgroundColor: KIDS_THEME.paper,
    borderRadius: 20,
    borderBottomLeftRadius: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.6)',
  },
  name: { fontSize: 10, fontWeight: '700', marginBottom: 2 },
  message: { fontSize: 13, lineHeight: 19, color: KIDS_THEME.ink },
  exampleBtn: {
    marginTop: 8,
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  exampleText: { fontSize: 11, fontWeight: '700' },
});
