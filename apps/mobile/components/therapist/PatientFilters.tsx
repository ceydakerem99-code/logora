import { View, Text, Pressable, ScrollView } from 'react-native';
import { COLORS } from '@logora/shared/constants';
import type { ActivityFilter, PerformanceFilter } from '@logora/shared/analytics';
import type { DisorderType } from '@logora/shared/types/database';
import { getDisorderLabel } from '@logora/shared/analytics';

interface PatientFiltersProps {
  ageFilter: 'all' | '3-5' | '6-8' | '9-12';
  disorderFilter: DisorderType | 'all';
  performanceFilter: PerformanceFilter;
  activityFilter: ActivityFilter;
  onAgeChange: (v: 'all' | '3-5' | '6-8' | '9-12') => void;
  onDisorderChange: (v: DisorderType | 'all') => void;
  onPerformanceChange: (v: PerformanceFilter) => void;
  onActivityChange: (v: ActivityFilter) => void;
}

function FilterChip({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      className={`px-3 py-1.5 rounded-full mr-2 mb-2 border ${
        active ? 'bg-primary/10 border-primary/30' : 'bg-white border-gray-200'
      }`}
    >
      <Text className={`text-xs font-semibold ${active ? 'text-primary' : 'text-gray-600'}`}>
        {label}
      </Text>
    </Pressable>
  );
}

const DISORDERS: (DisorderType | 'all')[] = [
  'all', 'articulation', 'stuttering', 'phonological', 'apraxia', 'aphasia', 'dyslexia',
];

export function PatientFilters(props: PatientFiltersProps) {
  return (
    <View className="mb-3">
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View className="flex-row flex-wrap px-1">
          <FilterChip label="Tüm Yaş" active={props.ageFilter === 'all'} onPress={() => props.onAgeChange('all')} />
          <FilterChip label="3-5" active={props.ageFilter === '3-5'} onPress={() => props.onAgeChange('3-5')} />
          <FilterChip label="6-8" active={props.ageFilter === '6-8'} onPress={() => props.onAgeChange('6-8')} />
          <FilterChip label="9-12" active={props.ageFilter === '9-12'} onPress={() => props.onAgeChange('9-12')} />
        </View>
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mt-1">
        <View className="flex-row">
          {DISORDERS.map((d) => (
            <FilterChip
              key={d}
              label={d === 'all' ? 'Tüm Bozukluklar' : getDisorderLabel(d)}
              active={props.disorderFilter === d}
              onPress={() => props.onDisorderChange(d)}
            />
          ))}
        </View>
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mt-1">
        <View className="flex-row">
          <FilterChip label="Tüm Performans" active={props.performanceFilter === 'all'} onPress={() => props.onPerformanceChange('all')} />
          <FilterChip label="Yüksek (%80+)" active={props.performanceFilter === 'high'} onPress={() => props.onPerformanceChange('high')} />
          <FilterChip label="Orta (%60-79)" active={props.performanceFilter === 'medium'} onPress={() => props.onPerformanceChange('medium')} />
          <FilterChip label="Düşük (<%60)" active={props.performanceFilter === 'low'} onPress={() => props.onPerformanceChange('low')} />
          <FilterChip label="Aktif" active={props.activityFilter === 'active'} onPress={() => props.onActivityChange('active')} />
          <FilterChip label="Risk Altında" active={props.activityFilter === 'at_risk'} onPress={() => props.onActivityChange('at_risk')} />
          <FilterChip label="Pasif" active={props.activityFilter === 'inactive'} onPress={() => props.onActivityChange('inactive')} />
        </View>
      </ScrollView>
    </View>
  );
}

export function ageRangeFromFilter(filter: 'all' | '3-5' | '6-8' | '9-12'): { min?: number; max?: number } {
  switch (filter) {
    case '3-5': return { min: 3, max: 5 };
    case '6-8': return { min: 6, max: 8 };
    case '9-12': return { min: 9, max: 12 };
    default: return {};
  }
}
