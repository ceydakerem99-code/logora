import { useEffect, useState } from 'react';
import { View, Text, Pressable, SafeAreaView, ScrollView, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../stores/authStore';
import { useExerciseStore } from '../../stores/exerciseStore';
import { getHomeRoute } from '../../lib/navigation';

type IoniconsName = keyof typeof Ionicons.glyphMap;

// Step 1: Goal/purpose selection items
const GOALS = [
  { id: 'articulation', label: 'Telaffuzumu geliştirmek istiyorum', icon: 'volume-high-outline' as IoniconsName },
  { id: 'stuttering', label: 'Kekemelikle yönetmeyi istiyorum', icon: 'chatbubbles-outline' as IoniconsName },
  { id: 'voice', label: 'Sesimi / konuşma tonumu geliştirmek istiyorum', icon: 'mic-outline' as IoniconsName },
  { id: 'rehabilitation', label: 'İnme / Hastalık sonrası dil becerilerimi geliştirmek istiyorum', icon: 'medkit-outline' as IoniconsName },
  { id: 'other', label: 'Diğer', icon: 'ellipsis-horizontal-outline' as IoniconsName },
];

// Step 2: Disorder area grid items
const DISORDER_AREAS = [
  { id: 'telaffuz', label: 'Telaffuz Çalışmaları', icon: 'volume-high-outline' as IoniconsName },
  { id: 'kekemelik', label: 'Kekemelik', icon: 'chatbubbles-outline' as IoniconsName },
  { id: 'ses-nefes', label: 'Ses & Nefes Çalışmaları', icon: 'mic-outline' as IoniconsName },
  { id: 'apraksi', label: 'Apraksi', icon: 'hand-left-outline' as IoniconsName },
  { id: 'dil-kelime', label: 'Dil & Kelime Çalışmaları', icon: 'document-text-outline' as IoniconsName },
  { id: 'afazi', label: 'Afazi', icon: 'chatbubble-ellipses-outline' as IoniconsName },
  { id: 'akicilik', label: 'Akıcılık Çalışmaları', icon: 'speedometer-outline' as IoniconsName },
  { id: 'fonolojik', label: 'Fonolojik Bozukluklar', icon: 'musical-notes-outline' as IoniconsName },
  { id: 'okuma-anlama', label: 'Okuma & Anlama', icon: 'book-outline' as IoniconsName },
  { id: 'disleksi', label: 'Disleksi', icon: 'glasses-outline' as IoniconsName },
  { id: 'hafiza-dikkat', label: 'Hafıza & Dikkat', icon: 'bulb-outline' as IoniconsName },
  { id: 'diger', label: 'Diğer Egzersizler', icon: 'apps-outline' as IoniconsName },
];

export default function DisorderSelectScreen() {
  const router = useRouter();
  const { profile, setOnboarded } = useAuthStore();
  const { fetchDisorders } = useExerciseStore();

  const [step, setStep] = useState(1);
  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);
  const [selectedAreas, setSelectedAreas] = useState<string[]>([]);

  useEffect(() => {
    fetchDisorders();
  }, []);

  const toggleGoal = (id: string) => {
    setSelectedGoals((prev) =>
      prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id]
    );
  };

  const toggleArea = (id: string) => {
    setSelectedAreas((prev) =>
      prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]
    );
  };

  const handleContinue = async () => {
    if (step === 1) {
      setStep(2);
      return;
    }

    await setOnboarded();
    if (profile) {
      router.replace(getHomeRoute(profile.role, true));
    }
  };

  const canContinue = step === 1 ? selectedGoals.length > 0 : selectedAreas.length > 0;

  return (
    <SafeAreaView style={styles.container}>
      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: step === 1 ? '50%' : '100%' }]} />
        </View>
        <Text style={styles.stepText}>{step} / 2</Text>
      </View>

      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {step === 1 ? (
          /* ── Step 1: Goal Selection ── */
          <View>
            <Text style={styles.pageTitle}>Hedefinizi seçin</Text>
            <Text style={styles.pageSubtitle}>
              Size ve yaşam alanlarını belirliyoruz.
            </Text>

            <View style={styles.goalsList}>
              {GOALS.map((goal) => {
                const isSelected = selectedGoals.includes(goal.id);
                return (
                  <Pressable
                    key={goal.id}
                    onPress={() => toggleGoal(goal.id)}
                    style={[styles.goalCard, isSelected && styles.goalCardSelected]}
                  >
                    <View style={[styles.checkbox, isSelected && styles.checkboxSelected]}>
                      {isSelected && (
                        <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                      )}
                    </View>
                    <Text
                      style={[styles.goalLabel, isSelected && styles.goalLabelSelected]}
                      numberOfLines={2}
                    >
                      {goal.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ) : (
          /* ── Step 2: Disorder Area Grid ── */
          <View>
            <Text style={styles.pageTitle}>Çalışma Alanınız Seç</Text>
            <Text style={styles.pageSubtitle}>
              Hangi alanda çalışmak istediğinizi seçebilirsiniz.
            </Text>

            <View style={styles.grid}>
              {DISORDER_AREAS.map((area) => {
                const isSelected = selectedAreas.includes(area.id);
                return (
                  <Pressable
                    key={area.id}
                    onPress={() => toggleArea(area.id)}
                    style={[styles.gridCard, isSelected && styles.gridCardSelected]}
                  >
                    <View style={[styles.gridIconCircle, isSelected && styles.gridIconCircleSelected]}>
                      <Ionicons
                        name={area.icon}
                        size={26}
                        color={isSelected ? '#7C3AED' : '#6B7280'}
                      />
                    </View>
                    <Text
                      style={[styles.gridLabel, isSelected && styles.gridLabelSelected]}
                      numberOfLines={2}
                    >
                      {area.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}
      </ScrollView>

      {/* Bottom Actions */}
      <View style={styles.bottomBar}>
        {step === 2 && (
          <Pressable
            onPress={() => setStep(1)}
            style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
          >
            <Ionicons name="arrow-back" size={20} color="#6B7280" />
            <Text style={styles.backBtnText}>Geri</Text>
          </Pressable>
        )}
        <Pressable
          onPress={handleContinue}
          disabled={!canContinue}
          style={({ pressed }) => [
            styles.continueBtn,
            step === 2 && styles.continueBtnExpanded,
            !canContinue && styles.continueBtnDisabled,
            pressed && canContinue ? styles.pressed : undefined,
          ]}
        >
          <Text style={[styles.continueBtnText, !canContinue && styles.continueBtnTextDisabled]}>
            Devam Et
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 8,
    gap: 12,
  },
  progressTrack: {
    flex: 1,
    height: 6,
    backgroundColor: '#E5E7EB',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#7C3AED',
    borderRadius: 3,
  },
  stepText: {
    fontSize: 13,
    color: '#9CA3AF',
    fontWeight: '500',
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 16,
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 6,
  },
  pageSubtitle: {
    fontSize: 15,
    color: '#6B7280',
    marginBottom: 28,
    lineHeight: 21,
  },

  /* Step 1: Goal Cards */
  goalsList: {
    gap: 12,
  },
  goalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    backgroundColor: '#FAFAFA',
  },
  goalCardSelected: {
    borderColor: '#7C3AED',
    backgroundColor: '#F5F3FF',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  checkboxSelected: {
    backgroundColor: '#7C3AED',
    borderColor: '#7C3AED',
  },
  goalLabel: {
    flex: 1,
    fontSize: 15,
    color: '#374151',
    lineHeight: 21,
  },
  goalLabelSelected: {
    color: '#5B21B6',
    fontWeight: '500',
  },

  /* Step 2: Disorder Grid */
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  gridCard: {
    width: '48%',
    padding: 16,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    backgroundColor: '#FAFAFA',
    alignItems: 'center',
    marginBottom: 12,
    minHeight: 110,
    justifyContent: 'center',
  },
  gridCardSelected: {
    borderColor: '#7C3AED',
    backgroundColor: '#F5F3FF',
  },
  gridIconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  gridIconCircleSelected: {
    backgroundColor: '#EDE9FE',
  },
  gridLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
    textAlign: 'center',
    lineHeight: 17,
  },
  gridLabelSelected: {
    color: '#7C3AED',
  },

  /* Bottom Bar */
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingBottom: 32,
    paddingTop: 12,
    gap: 12,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    gap: 6,
  },
  backBtnText: {
    fontSize: 15,
    color: '#6B7280',
    fontWeight: '500',
  },
  continueBtn: {
    flex: 1,
    backgroundColor: '#7C3AED',
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  continueBtnExpanded: {},
  continueBtnDisabled: {
    backgroundColor: '#E5E7EB',
  },
  continueBtnText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 17,
  },
  continueBtnTextDisabled: {
    color: '#9CA3AF',
  },
  pressed: {
    opacity: 0.85,
  },
});
