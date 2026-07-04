import { View, Pressable, StyleSheet } from 'react-native';
import Animated, { FadeInDown, FadeOut } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { MascotCompanion } from './mascot/MascotCompanion';
import { KIDS_THEME, STORYBOOK_SHADOW } from '../../lib/kids/theme';
import { useMascotBehavior } from '../../hooks/useMascotBehavior';

interface MascotGreetingBannerProps {
  visible?: boolean;
  onDismiss?: () => void;
}

/** Return-visit greeting with emotional mascot welcome */
export function MascotGreetingBanner({ visible = true, onDismiss }: MascotGreetingBannerProps) {
  const { mascot, equipped, greeting, isReturnVisit, dismissGreeting, getStateForEvent } =
    useMascotBehavior();

  if (!visible) return null;

  const handleDismiss = async () => {
    await dismissGreeting();
    onDismiss?.();
  };

  return (
    <Animated.View entering={FadeInDown.duration(400)} exiting={FadeOut} style={styles.wrap}>
      <View style={[styles.card, STORYBOOK_SHADOW.card]}>
        <MascotCompanion
          mascot={mascot}
          message={greeting}
          state={getStateForEvent(isReturnVisit ? 'return' : 'greeting')}
          accessories={equipped}
          compact
          entering={false}
        />
        <Pressable onPress={handleDismiss} style={styles.dismiss}>
          <Ionicons name="close-circle" size={22} color={KIDS_THEME.inkSoft} />
        </Pressable>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginHorizontal: 20, marginTop: 12 },
  card: {
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: 20,
    paddingTop: 8,
    paddingBottom: 4,
    position: 'relative',
  },
  dismiss: { position: 'absolute', top: 8, right: 8, zIndex: 2 },
});
