import { View, Text, Modal, Pressable, StyleSheet } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { STORY_FINALE } from '../../../lib/kids/story/ending';
import { KIDS_THEME, STORYBOOK_SHADOW } from '../../../lib/kids/theme';
import { MascotCharacter } from '../mascot/MascotCharacter';
import type { MascotType } from '@logora/shared/types/database';

interface StoryFinaleModalProps {
  visible: boolean;
  mascot?: MascotType;
  onClose: () => void;
}

export function StoryFinaleModal({ visible, mascot = 'panda', onClose }: StoryFinaleModalProps) {
  if (!visible) return null;

  const { title, subtitle, slides, rewards } = STORY_FINALE;

  return (
    <Modal visible transparent animationType="fade">
      <View style={styles.overlay}>
        <Animated.View entering={ZoomIn.duration(500)}>
          <LinearGradient colors={['#6D28D9', '#F59E0B', '#FDE047']} style={[styles.card, STORYBOOK_SHADOW.float]}>
            <MascotCharacter type={mascot} state="victory" size="lg" />
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.subtitle}>{subtitle}</Text>

            {slides.slice(0, 2).map((s, i) => (
              <View key={i} style={styles.slide}>
                <Text style={styles.slideEmoji}>{s.emoji}</Text>
                <Text style={styles.slideText}>{s.text}</Text>
              </View>
            ))}

            <View style={styles.rewards}>
              <Text style={styles.rewardTitle}>Final Ödüller</Text>
              <Text style={styles.rewardLine}>🏅 Usta Rozeti</Text>
              <Text style={styles.rewardLine}>📦 Efsanevi Sandık</Text>
              <Text style={styles.rewardLine}>👑 Özel Taç Aksesuarı</Text>
              <Text style={styles.rewardLine}>💰 +{rewards.coins} · ⚡ +{rewards.xp} deneyim</Text>
            </View>

            <Pressable onPress={onClose} style={styles.btn}>
              <Text style={styles.btnText}>Maceraya Devam!</Text>
            </Pressable>
          </LinearGradient>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.65)', justifyContent: 'center', padding: 24 },
  card: { borderRadius: 28, padding: 28, alignItems: 'center' },
  title: { color: '#fff', fontSize: 24, fontWeight: 'bold', marginTop: 12, textAlign: 'center' },
  subtitle: { color: 'rgba(255,255,255,0.9)', fontSize: 14, marginTop: 4, textAlign: 'center' },
  slide: { flexDirection: 'row', alignItems: 'center', marginTop: 12, width: '100%' },
  slideEmoji: { fontSize: 28, marginRight: 10 },
  slideText: { flex: 1, color: 'rgba(255,255,255,0.95)', fontSize: 13, lineHeight: 20 },
  rewards: { backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 16, padding: 16, marginTop: 16, width: '100%' },
  rewardTitle: { color: '#fff', fontWeight: 'bold', fontSize: 14, marginBottom: 8, textAlign: 'center' },
  rewardLine: { color: '#fff', fontSize: 13, marginBottom: 4, textAlign: 'center' },
  btn: { backgroundColor: '#fff', borderRadius: 16, paddingVertical: 16, paddingHorizontal: 32, marginTop: 20 },
  btnText: { color: KIDS_THEME.magic, fontWeight: 'bold', fontSize: 16 },
});
