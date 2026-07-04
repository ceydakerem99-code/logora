import { useState, useEffect } from 'react';
import { View, ScrollView, SafeAreaView, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SIMULATION_CONFIGS } from '../../../lib/adult/simulation/scenarios';
import { SIMULATION_DIFFICULTY_CONFIG, type SimulationDifficulty } from '../../../lib/adult/simulation/types';
import { AdultCard, useAdultTheme, AdultText, AdultBackHeader } from '../../../components/adult';
import { SP, RADIUS, MIN_TOUCH } from '../../../lib/adult/theme';
import { useAdultStore } from '../../../stores/adultStore';

const ICON_MAP: Record<string, keyof typeof Ionicons.glyphMap> = {
  briefcase: 'briefcase',
  restaurant: 'restaurant',
  call: 'call',
  people: 'people',
  easel: 'easel',
  headset: 'headset',
  medkit: 'medkit',
  navigate: 'navigate',
  bed: 'bed',
  megaphone: 'megaphone',
};

export default function SimulationIndexScreen() {
  const router = useRouter();
  const theme = useAdultTheme();
  const { simulationHistory, load, isLoaded } = useAdultStore();
  const [difficulty, setDifficulty] = useState<SimulationDifficulty>('medium');

  useEffect(() => {
    if (!isLoaded) load();
  }, [isLoaded, load]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <AdultBackHeader title="AI Simülasyon" subtitle="Gerçek hayat konuşma pratiği" />

      <ScrollView style={{ padding: SP.md }} contentContainerStyle={{ paddingBottom: SP.xl }} showsVerticalScrollIndicator={false}>
        <AdultText variant="label" color="muted" style={{ marginBottom: SP.sm }}>ZORLUK</AdultText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: SP.sm, marginBottom: SP.md }}>
          {(Object.keys(SIMULATION_DIFFICULTY_CONFIG) as SimulationDifficulty[]).map((d) => {
            const cfg = SIMULATION_DIFFICULTY_CONFIG[d];
            const active = difficulty === d;
            return (
              <Pressable
                key={d}
                onPress={() => setDifficulty(d)}
                style={{
                  minHeight: MIN_TOUCH - 8,
                  paddingHorizontal: SP.md,
                  paddingVertical: SP.sm,
                  borderRadius: RADIUS.lg,
                  backgroundColor: active ? theme.primaryMuted : theme.surface,
                  borderWidth: 1.5,
                  borderColor: active ? theme.primary : theme.border,
                }}
              >
                <AdultText variant="caption" color={active ? 'primary' : 'default'} style={{ fontWeight: '700' }}>
                  {cfg.label}
                </AdultText>
                <AdultText variant="caption" color="muted" style={{ fontSize: 10, marginTop: 2 }}>
                  {cfg.maxTurns} tur
                </AdultText>
              </Pressable>
            );
          })}
        </View>

        <AdultText variant="caption" color="muted" style={{ marginBottom: SP.lg }}>
          {SIMULATION_DIFFICULTY_CONFIG[difficulty].description}
        </AdultText>

        <AdultText variant="label" color="muted" style={{ marginBottom: SP.sm }}>SENARYOLAR</AdultText>
        {SIMULATION_CONFIGS.map((scenario) => (
          <Pressable
            key={scenario.id}
            onPress={() => router.push({
              pathname: '/(adult)/simulation/[id]',
              params: { id: scenario.id, difficulty },
            })}
          >
            <AdultCard elevated style={{ marginBottom: SP.sm }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={{
                  width: 48, height: 48, borderRadius: RADIUS.md,
                  backgroundColor: theme.primaryMuted,
                  alignItems: 'center', justifyContent: 'center', marginRight: SP.md,
                }}>
                  <Ionicons name={ICON_MAP[scenario.icon] ?? 'chatbubbles'} size={22} color={theme.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <AdultText variant="h3">{scenario.title}</AdultText>
                  <AdultText variant="caption" color="muted">{scenario.setting}</AdultText>
                </View>
                <Ionicons name="chevron-forward" size={20} color={theme.textMuted} />
              </View>
            </AdultCard>
          </Pressable>
        ))}

        {simulationHistory.length > 0 && (
          <>
            <AdultText variant="label" color="muted" style={{ marginTop: SP.lg, marginBottom: SP.sm }}>SON OTURUMLAR</AdultText>
            {simulationHistory.slice(0, 5).map((s) => (
              <AdultCard key={s.id} style={{ marginBottom: SP.sm }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <View>
                    <AdultText variant="bodyMedium">{s.title}</AdultText>
                    <AdultText variant="caption" color="muted">
                      {SIMULATION_DIFFICULTY_CONFIG[s.difficulty].label} · {new Date(s.timestamp).toLocaleDateString('tr-TR')}
                    </AdultText>
                  </View>
                  <AdultText variant="h3" color="primary">%{s.summary.overallScore}</AdultText>
                </View>
              </AdultCard>
            ))}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
