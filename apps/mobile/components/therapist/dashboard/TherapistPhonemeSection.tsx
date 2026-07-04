import { View, Text, StyleSheet } from 'react-native';
import type { ChildAnalytics } from '@logora/shared/analytics';
import { PhonemeHeatmap, PhonemeRankLists } from '../PhonemeHeatmap';

interface TherapistPhonemeSectionProps {
  analytics: ChildAnalytics;
}

export function TherapistPhonemeSection({ analytics }: TherapistPhonemeSectionProps) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.sectionTitle}>Fonem ısı haritası</Text>
      <Text style={styles.sectionSub}>Güçlü ve zayıf yönler bir bakışta</Text>
      <PhonemeHeatmap phonemes={analytics.phonemes.all} title="Doğruluk tablosu" />
      <View style={styles.ranks}>
        <PhonemeRankLists
          strongest={analytics.phonemes.strongest}
          weakest={analytics.phonemes.weakest}
          problemSounds={analytics.phonemes.problemSounds}
          locale="tr"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginHorizontal: 20, marginTop: 24 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: '#0F172A' },
  sectionSub: { fontSize: 12, color: '#64748B', marginTop: 2, marginBottom: 12 },
  ranks: { marginTop: 12 },
});
