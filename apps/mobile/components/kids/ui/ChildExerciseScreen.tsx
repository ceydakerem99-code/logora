import { View, Text, Pressable, ActivityIndicator, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { ChildHeader } from './ChildHeader';
import { CHILD_UI, getWordFirstLetter, getWordIllustration } from './ChildDesignSystem';
import type { MascotType } from '@logora/shared/types/database';

interface ChildExerciseScreenProps {
  roundIndex: number;
  totalRounds: number;
  displayText: string;
  highlightWord?: string;
  illustrationEmoji?: string;
  coins?: number;
  stars?: number;
  mascot?: MascotType;
  isRecording: boolean;
  isAnalyzing: boolean;
  metering: number;
  onMicPress: () => void;
  onBack: () => void;
}

export function ChildExerciseScreen({
  roundIndex,
  totalRounds,
  displayText,
  highlightWord,
  illustrationEmoji,
  coins,
  stars,
  mascot,
  isRecording,
  isAnalyzing,
  onMicPress,
  onBack,
}: ChildExerciseScreenProps) {
  const progress = totalRounds > 0 ? (roundIndex + 1) / totalRounds : 0;
  const word = highlightWord ?? displayText.split(' ').pop() ?? displayText;
  const letter = getWordFirstLetter(word);
  const emoji = illustrationEmoji ?? getWordIllustration(word);

  return (
    <SafeAreaView style={styles.safe}>
      <ChildHeader coins={coins} stars={stars} mascot={mascot} showBack onBack={onBack} />

      <View style={styles.progressRow}>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
        </View>
        <Text style={styles.progressLabel}>
          {roundIndex + 1} / {totalRounds}
        </Text>
      </View>

      <View style={styles.instruction}>
        <Text style={styles.instructionText}>
          <Text style={styles.letter}>"{letter.toLowerCase()}"</Text> sesini söyle
        </Text>
      </View>

      <View style={styles.letterCards}>
        {[letter, letter, letter].map((l, i) => (
          <View key={i} style={styles.letterCard}>
            <Text style={styles.letterCardText}>{l.toLowerCase()}</Text>
          </View>
        ))}
      </View>

      <View style={styles.illustrationBox}>
        <Text style={styles.illustrationEmoji}>{emoji}</Text>
      </View>

      <View style={styles.micArea}>
        <Pressable
          onPress={onMicPress}
          disabled={isAnalyzing}
          style={({ pressed }) => [
            styles.micBtn,
            isRecording && styles.micRecording,
            isAnalyzing && styles.micAnalyzing,
            pressed && styles.micPressed,
          ]}
        >
          {isAnalyzing ? (
            <ActivityIndicator color="#fff" size="large" />
          ) : (
            <Ionicons name={isRecording ? 'stop' : 'mic'} size={40} color="#fff" />
          )}
        </Pressable>
        <Text style={styles.micHint}>
          {isAnalyzing ? 'Analiz ediliyor...' : isRecording ? 'Konuş...' : 'Mikrofona bas'}
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: CHILD_UI.bg },
  progressRow: { paddingHorizontal: 24, marginTop: 12, flexDirection: 'row', alignItems: 'center', gap: 12 },
  progressTrack: {
    flex: 1,
    height: 8,
    backgroundColor: CHILD_UI.purpleLight,
    borderRadius: 8,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: CHILD_UI.purple, borderRadius: 8 },
  progressLabel: { fontSize: 13, fontWeight: '800', color: CHILD_UI.purple, minWidth: 44, textAlign: 'right' },
  instruction: { paddingHorizontal: 28, marginTop: 24 },
  instructionText: { fontSize: 22, fontWeight: '800', color: CHILD_UI.text, textAlign: 'center', lineHeight: 32 },
  letter: { color: CHILD_UI.purple, fontWeight: '900' },
  letterCards: { flexDirection: 'row', justifyContent: 'center', gap: 12, marginTop: 20, paddingHorizontal: 24 },
  letterCard: {
    width: 72,
    height: 72,
    borderRadius: 16,
    backgroundColor: CHILD_UI.yellow,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FDE68A',
  },
  letterCardText: { fontSize: 32, fontWeight: '900', color: CHILD_UI.text },
  highlight: { color: CHILD_UI.purple },
  illustrationBox: {
    marginHorizontal: 24,
    marginTop: 20,
    minHeight: 160,
    backgroundColor: CHILD_UI.bgSoft,
    borderRadius: CHILD_UI.radiusLg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: CHILD_UI.border,
  },
  illustrationEmoji: { fontSize: 140 },
  micArea: { alignItems: 'center', paddingBottom: 40, paddingTop: 20 },
  micBtn: {
    width: CHILD_UI.micSize,
    height: CHILD_UI.micSize,
    borderRadius: CHILD_UI.micSize / 2,
    backgroundColor: CHILD_UI.purple,
    alignItems: 'center',
    justifyContent: 'center',
    ...CHILD_UI.shadow,
  },
  micRecording: { backgroundColor: '#EF4444' },
  micAnalyzing: { backgroundColor: '#9CA3AF' },
  micPressed: { transform: [{ scale: 0.96 }] },
  micHint: { marginTop: 14, fontSize: 14, color: CHILD_UI.textMuted, fontWeight: '600' },
});
