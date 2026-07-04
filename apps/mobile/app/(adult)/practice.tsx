import { useEffect, useMemo } from 'react';
import { View, ScrollView, SafeAreaView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAdultStore } from '../../stores/adultStore';
import {
  AdultCard, AdultScreenHeader, LevelPath, useAdultTheme, AdultText, AdultQuickTile,
} from '../../components/adult';
import { SP, RADIUS, MIN_TOUCH } from '../../lib/adult/theme';
import { buildAdultCourses, applyProgressToCourses, getLevelExercises } from '../../lib/adult/progression';
import { getPoolStats } from '../../lib/adult/exercisePools';
import type { AdultLevel } from '../../lib/adult/progression';

export default function AdultPracticeScreen() {
  const router = useRouter();
  const theme = useAdultTheme();
  const { profile, stats, load, exerciseHistory } = useAdultStore();

  useEffect(() => { load(); }, []);

  const poolStats = getPoolStats();

  const courses = useMemo(
    () => applyProgressToCourses(
      buildAdultCourses(profile.goals),
      stats.completedLevelIds ?? [],
      stats.failedLevelIds ?? [],
      stats.levelMastery ?? {},
    ),
    [profile.goals, stats],
  );

  const completedLevels = (stats.completedLevelIds ?? []).length;
  const totalLevels = courses.reduce((n, c) => n + c.units.reduce((u, unit) => u + unit.levels.length, 0), 0);

  const handleLevelSelect = (level: AdultLevel) => {
    if (level.status === 'locked') return;
    const exercises = getLevelExercises(level, {
      excludeIds: new Set(exerciseHistory.completedIds),
    });
    const ex = exercises[0];
    router.push({
      pathname: '/(adult)/session/[id]',
      params: {
        id: level.id,
        text: ex?.text ?? `${level.title} — net ve sakin konuşun`,
        levelId: level.id,
      },
    });
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <AdultScreenHeader
        title="Pratik"
        subtitle={`${completedLevels}/${totalLevels} seviye · ${poolStats.totalExercises.toLocaleString('tr-TR')}+ egzersiz`}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: SP.md, paddingBottom: SP.xxl }}
      >
        <AdultCard
          onPress={() => router.push('/(adult)/practice-session')}
          style={{ marginBottom: SP.lg, overflow: 'hidden', padding: 0 }}
        >
          <LinearGradient
            colors={[theme.gradientStart, theme.gradientEnd]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={{ padding: SP.lg, flexDirection: 'row', alignItems: 'center', minHeight: MIN_TOUCH + SP.md }}
          >
            <View style={{ flex: 1 }}>
              <AdultText variant="h2" style={{ color: '#FFF' }}>15 Dakikalık Seans</AdultText>
              <AdultText variant="caption" style={{ color: '#FFFFFFBB', marginTop: SP.xs }}>
                Adaptif zorluk · kişisel karışım
              </AdultText>
            </View>
            <View style={{
              width: MIN_TOUCH, height: MIN_TOUCH, borderRadius: RADIUS.lg,
              backgroundColor: '#FFFFFF22', alignItems: 'center', justifyContent: 'center',
            }}>
              <Ionicons name="play" size={24} color="#FFF" />
            </View>
          </LinearGradient>
        </AdultCard>

        <AdultCard elevated style={{ marginBottom: SP.lg, padding: SP.lg }}>
          <LevelPath courses={courses} onSelectLevel={handleLevelSelect} />
        </AdultCard>

        <AdultText variant="label" color="muted" style={{ marginBottom: SP.sm }}>GELİŞMİŞ MODÜLLER</AdultText>
        <AdultQuickTile
          subtitle="SİMÜLASYON"
          title="Gerçek Hayat Senaryoları"
          detail="10 AI destekli konuşma"
          icon="people"
          iconBg={theme.secondaryMuted}
          iconColor={theme.secondary}
          onPress={() => router.push('/(adult)/simulation')}
        />
        <AdultQuickTile
          subtitle="HALKA AÇIK KONUŞMA"
          title="Sunum & Özgüven"
          detail="4 pratik modu"
          icon="megaphone"
          iconBg={theme.primaryMuted}
          iconColor={theme.primary}
          onPress={() => router.push('/(adult)/public-speaking')}
        />
      </ScrollView>
    </SafeAreaView>
  );
}
