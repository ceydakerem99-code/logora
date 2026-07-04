import { useState, useRef, useEffect, useCallback } from 'react';
import { View, Text, Pressable, SafeAreaView, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  FadeIn,
  FadeInUp,
} from 'react-native-reanimated';
import { useExerciseStore } from '../../stores/exerciseStore';
import { useAuthStore } from '../../stores/authStore';
import { COLORS } from '@logora/shared/constants';
import { AudioRecorder } from '../../lib/audioRecorder';
import { transcribeAudio } from '../../lib/voiceAnalysis';
import { WaveformVisualizer } from '../../components/WaveformVisualizer';

const DEMO_WORDS = ['Roket', 'Araba', 'Karınca', 'Portakal', 'Rüzgar', 'Karpuz', 'Türkiye', 'Paratoner', 'Tren', 'Mor'];

export default function ExerciseDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { currentExercise, exercises, setCurrentExercise, saveVoiceRecord, setLastAnalysisResult } = useExerciseStore();
  const { profile } = useAuthStore();

  const [isRecording, setIsRecording] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [currentItemIndex, setCurrentItemIndex] = useState(0);
  const [metering, setMetering] = useState<number | null>(null);

  const recorderRef = useRef<AudioRecorder | null>(null);

  const pulseScale = useSharedValue(1);

  const exercise = currentExercise || exercises.find(e => e.id === id);

  const content = exercise?.content as Record<string, any> | undefined;
  const items: string[] = content?.words || content?.syllables || content?.letters || content?.sentences || content?.steps || DEMO_WORDS;
  const totalItems = items.length;
  const currentWord = items[currentItemIndex] || DEMO_WORDS[0];

  useEffect(() => {
    if (!exercise && exercises.length > 0) {
      const found = exercises.find(e => e.id === id);
      if (found) setCurrentExercise(found);
    }
  }, [id, exercises]);

  useEffect(() => {
    const recorder = new AudioRecorder();
    recorderRef.current = recorder;
    const unsubscribe = recorder.subscribe((state) => {
      setIsRecording(state.status === 'recording');
      setMetering(state.metering);
      if (state.status === 'recording') {
        setRecordingDuration(Math.floor(state.durationMs / 1000));
      }
    });
    return () => {
      unsubscribe();
      recorder.cancel().catch(() => {});
    };
  }, []);

  useEffect(() => {
    if (isRecording) {
      pulseScale.value = withRepeat(
        withSequence(
          withTiming(1.15, { duration: 600 }),
          withTiming(1, { duration: 600 }),
        ),
        -1,
        true,
      );
    } else {
      pulseScale.value = withTiming(1, { duration: 200 });
    }
  }, [isRecording]);

  const pulseAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
  }));

  const formatDuration = useCallback((seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  }, []);

  const startRecording = async () => {
    const recorder = recorderRef.current;
    if (!recorder) return;
    try {
      await recorder.start();
      setRecordingDuration(0);
    } catch (error: any) {
      Alert.alert('Hata', error.message || 'Kayıt başlatılamadı.');
    }
  };

  const stopRecording = async () => {
    const recorder = recorderRef.current;
    if (!recorder || !profile) return;

    setIsAnalyzing(true);
    try {
      const state = await recorder.stop();
      setIsRecording(false);

      if (!state.uri) {
        Alert.alert('Hata', 'Kayıt alınamadı.');
        return;
      }

      const result = await transcribeAudio(
        state.uri,
        currentWord,
        String(exercise?.id ?? id),
        profile.id,
        {
          recordingMeta: { durationMs: state.durationMs, peakMeteringDb: state.peakMeteringDb },
          exerciseType: 'exercise',
        },
      );

      setLastAnalysisResult(result);

      if (exercise && !result.voice_record_id) {
        void saveVoiceRecord({
          user_id: profile.id,
          child_id: null,
          exercise_id: exercise.id,
          custom_exercise_id: null,
          audio_url: state.uri,
          duration_seconds: Math.round(state.durationMs / 1000),
          transcript: result.transcript,
          expected_text: currentWord,
          pronunciation_score: result.pronunciation_score,
          fluency_score: result.fluency_score,
          rhythm_score: result.rhythm_score,
          speed_score: result.speed_score,
          pause_score: result.pause_score,
          overall_score: result.overall_score,
          phoneme_analysis: result.phoneme_analysis,
          therapist_notes: null,
        });
      }

      router.push({
        pathname: '/exercise/result',
        params: {
          score: String(result.overall_score),
          word: currentWord,
          currentIndex: String(currentItemIndex),
          totalItems: String(totalItems),
          exerciseId: String(id),
          feedback: result.feedback?.[0] ?? '',
        },
      });
    } catch (error) {
      console.error('Stop recording error:', error);
      Alert.alert('Hata', 'Ses analizi tamamlanamadı.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const progressPercent = totalItems > 0 ? ((currentItemIndex + 1) / totalItems) * 100 : 0;

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Header */}
      <View className="flex-row items-center justify-between px-6 pt-2 pb-2">
        <Pressable
          onPress={() => router.back()}
          className="w-10 h-10 items-center justify-center rounded-full bg-gray-50"
        >
          <Ionicons name="close" size={22} color="#374151" />
        </Pressable>
        <Text className="text-sm font-semibold text-gray-500">
          {currentItemIndex + 1} / {totalItems}
        </Text>
        <View className="w-10" />
      </View>

      {/* Progress Bar */}
      <View className="mx-6 h-2 bg-gray-100 rounded-full overflow-hidden">
        <View
          className="h-full bg-primary rounded-full"
          style={{ width: `${progressPercent}%` }}
        />
      </View>

      {/* Timer */}
      {isRecording && (
        <Animated.View entering={FadeIn.duration(300)} className="items-center mt-4">
          <View className="bg-red-50 px-4 py-1.5 rounded-full flex-row items-center">
            <View className="w-2 h-2 rounded-full bg-red-500 mr-2" />
            <Text className="text-red-500 font-semibold text-sm">
              {formatDuration(recordingDuration)}
            </Text>
          </View>
        </Animated.View>
      )}

      {/* Content */}
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24 }}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInUp.duration(500)} className="items-center">
          <View className="bg-gray-50 rounded-3xl px-12 py-10 items-center mb-6 w-full">
            <Text className="text-5xl font-bold text-gray-900 text-center mb-4">
              {currentWord}
            </Text>
            <Text className="text-gray-400 text-sm text-center">
              Doğru telaffuz etmeye çalış:
            </Text>
            <View className="flex-row mt-3 flex-wrap justify-center">
              {currentWord.split('').map((char, i) => (
                <View
                  key={i}
                  className={`px-2 py-1 mx-0.5 rounded-lg ${
                    char.toLowerCase() === 'r' ? 'bg-primary-100' : 'bg-gray-100'
                  }`}
                >
                  <Text className={`text-lg font-bold ${
                    char.toLowerCase() === 'r' ? 'text-primary' : 'text-gray-600'
                  }`}>
                    {char}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </Animated.View>
      </ScrollView>

      {/* Bottom Controls */}
      <View className="items-center pb-10 pt-4">
        <Animated.View style={pulseAnimatedStyle}>
          <Pressable
            onPress={isRecording ? stopRecording : startRecording}
            disabled={isAnalyzing}
            className={`w-20 h-20 rounded-full items-center justify-center ${
              isAnalyzing ? 'bg-gray-400' : isRecording ? 'bg-red-500' : 'bg-primary'
            }`}
            style={{
              shadowColor: isRecording ? '#EF4444' : COLORS.primary,
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.4,
              shadowRadius: 12,
              elevation: 6,
            }}
          >
            {isAnalyzing ? (
              <ActivityIndicator color="#fff" size="large" />
            ) : (
              <Ionicons name={isRecording ? 'stop' : 'mic'} size={32} color="#fff" />
            )}
          </Pressable>
        </Animated.View>
        <View className="w-48 mt-4">
          <WaveformVisualizer metering={metering} isActive={isRecording} color={COLORS.primary} />
        </View>
        <Text className="text-gray-400 text-xs mt-3 font-medium">
          {isAnalyzing
            ? 'Telaffuz analiz ediliyor...'
            : isRecording
              ? 'Kaydı durdurmak için dokun'
              : 'Kayıt başlatmak için dokun'}
        </Text>
      </View>
    </SafeAreaView>
  );
}
