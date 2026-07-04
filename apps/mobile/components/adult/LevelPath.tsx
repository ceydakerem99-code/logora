import { View, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import type { AdultCourse, AdultLevel } from '../../lib/adult/progression';
import { SP, RADIUS } from '../../lib/adult/theme';
import { useAdultTheme } from './AdultThemeProvider';
import { AdultText } from './AdultTypography';

interface Props {
  courses: AdultCourse[];
  onSelectLevel: (level: AdultLevel) => void;
}

const NODE_SIZE = 60;

function nodeBorder(level: AdultLevel, theme: ReturnType<typeof useAdultTheme>): string {
  if (level.status === 'mastered') return theme.accent;
  if (level.status === 'failed') return theme.error;
  if (level.status === 'locked') return theme.border;
  return theme.primary;
}

function LevelNode({ level, index, onPress }: { level: AdultLevel; index: number; onPress: () => void }) {
  const theme = useAdultTheme();
  const scale = useSharedValue(1);
  const locked = level.status === 'locked';
  const mastered = level.status === 'mastered';
  const failed = level.status === 'failed';
  const active = !locked && !mastered;
  const offset = index % 2 === 0 ? 0 : SP.xl;
  const borderColor = nodeBorder(level, theme);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <View style={{ alignItems: 'center', marginLeft: offset, marginBottom: SP.sm }}>
      <Pressable
        onPress={onPress}
        disabled={locked}
        onPressIn={() => { if (!locked) scale.value = withSpring(0.92); }}
        onPressOut={() => { scale.value = withSpring(1); }}
        style={{ opacity: locked ? 0.4 : 1 }}
      >
        <Animated.View style={animStyle}>
          {mastered ? (
            <LinearGradient
              colors={[theme.accent, theme.accent + 'CC']}
              style={{
                width: NODE_SIZE, height: NODE_SIZE, borderRadius: NODE_SIZE / 2,
                alignItems: 'center', justifyContent: 'center',
                shadowColor: theme.accent,
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.35,
                shadowRadius: 10,
              }}
            >
              <Ionicons name="checkmark" size={26} color="#FFF" />
            </LinearGradient>
          ) : (
            <View style={{
              width: NODE_SIZE, height: NODE_SIZE, borderRadius: NODE_SIZE / 2,
              backgroundColor: active ? theme.primaryMuted : theme.surface,
              borderWidth: 3,
              borderColor,
              alignItems: 'center', justifyContent: 'center',
              shadowColor: active ? theme.glow : 'transparent',
              shadowOffset: { width: 0, height: 3 },
              shadowOpacity: active ? 0.8 : 0,
              shadowRadius: 8,
            }}>
              {locked ? (
                <Ionicons name="lock-closed" size={20} color={theme.textMuted} />
              ) : failed ? (
                <Ionicons name="refresh" size={22} color={theme.error} />
              ) : (
                <AdultText variant="bodyMedium" style={{ color: theme.primary, fontWeight: '700' }}>
                  {level.order + 1}
                </AdultText>
              )}
            </View>
          )}
        </Animated.View>
      </Pressable>
      <AdultText variant="caption" color="muted" style={{ marginTop: SP.sm, maxWidth: 80, textAlign: 'center' }} numberOfLines={2}>
        {level.title}
      </AdultText>
    </View>
  );
}

function Connector({ active, tall }: { active: boolean; tall?: boolean }) {
  const theme = useAdultTheme();
  return (
    <View style={{
      width: 4,
      height: tall ? SP.xl : SP.lg,
      backgroundColor: active ? theme.primary + '50' : theme.border,
      alignSelf: 'center',
      borderRadius: 2,
    }} />
  );
}

export function LevelPath({ courses, onSelectLevel }: Props) {
  const theme = useAdultTheme();
  const course = courses[0];
  if (!course) return null;

  const allLevels = course.units.flatMap((u) => u.levels);

  return (
    <View>
      <View style={{ marginBottom: SP.lg }}>
        <AdultText variant="h2">{course.title}</AdultText>
        <AdultText variant="caption" color="muted" style={{ marginTop: SP.xs }}>
          {course.units.length} ünite · {allLevels.length} seviye · yol haritası
        </AdultText>
      </View>

      {course.units.map((unit, ui) => (
        <View key={unit.id} style={{ marginBottom: SP.lg }}>
          <View style={{
            backgroundColor: theme.secondaryMuted,
            borderRadius: RADIUS.pill,
            paddingHorizontal: SP.md,
            paddingVertical: SP.sm,
            alignSelf: 'flex-start',
            marginBottom: SP.md,
          }}>
            <AdultText variant="caption" color="primary" style={{ fontWeight: '700' }}>{unit.title}</AdultText>
          </View>

          {unit.levels.map((level, li) => {
            const globalIndex = course.units.slice(0, ui).reduce((n, u) => n + u.levels.length, 0) + li;
            const prev = globalIndex > 0 ? allLevels[globalIndex - 1] : null;
            const pathActive = prev?.status === 'mastered' || level.status !== 'locked';
            return (
              <View key={level.id}>
                {li > 0 && <Connector active={pathActive} tall={globalIndex % 2 === 1} />}
                <LevelNode
                  level={level}
                  index={globalIndex}
                  onPress={() => onSelectLevel(level)}
                />
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}

/** @deprecated use LevelPath */
export function LevelMap({ courses, onSelectLevel }: Props) {
  return <LevelPath courses={courses} onSelectLevel={onSelectLevel} />;
}
