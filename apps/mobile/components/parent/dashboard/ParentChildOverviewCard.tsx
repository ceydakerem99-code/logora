import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import type { KidsWorld } from '../../../lib/kids/worlds';

interface ParentChildOverviewCardProps {
  childName: string;
  world: KidsWorld;
  level: number;
  streak: number;
  weeklySessions: number;
}

export function ParentChildOverviewCard({
  childName,
  world,
  level,
  streak,
  weeklySessions,
}: ParentChildOverviewCardProps) {
  return (
    <LinearGradient colors={['#FFFFFF', '#FFF7ED']} style={styles.card}>
      <View style={styles.header}>
            <Text style={styles.greeting}>Merhaba, {childName.split(' ')[0]}!</Text>
        <Text style={styles.worldEmoji}>{world.emoji}</Text>
      </View>

      <View style={styles.worldBlock}>
        <Text style={styles.worldLabel}>Mevcut dünya</Text>
        <Text style={styles.worldName}>{world.title}</Text>
        <Text style={styles.worldSub}>{world.subtitle}</Text>
      </View>

      <View style={styles.statsRow}>
        <StatPill label="Seviye" value={`${level}`} emoji="⭐" />
        <StatPill label="Seri" value={`${streak}`} emoji="🔥" />
        <StatPill label="Bu hafta" value={`${weeklySessions}`} emoji="📅" suffix=" seans" />
      </View>
    </LinearGradient>
  );
}

function StatPill({
  label,
  value,
  emoji,
  suffix = '',
}: {
  label: string;
  value: string;
  emoji: string;
  suffix?: string;
}) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statEmoji}>{emoji}</Text>
      <Text style={styles.statValue}>
        {value}
        {suffix ? <Text style={styles.statSuffix}>{suffix}</Text> : null}
      </Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 20,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: '#FED7AA',
    shadowColor: '#EA580C',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  greeting: { fontSize: 13, fontWeight: '700', color: '#78716C' },
  worldEmoji: { fontSize: 32 },
  worldBlock: { marginBottom: 16 },
  worldLabel: { fontSize: 10, fontWeight: '800', color: '#EA580C', textTransform: 'uppercase', letterSpacing: 0.6 },
  worldName: { fontSize: 22, fontWeight: '900', color: '#292524', marginTop: 4 },
  worldSub: { fontSize: 12, fontWeight: '600', color: '#A8A29E', marginTop: 2 },
  statsRow: { flexDirection: 'row', gap: 8 },
  stat: {
    flex: 1,
    backgroundColor: '#FFFBEB',
    borderRadius: 16,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FEF3C7',
  },
  statEmoji: { fontSize: 18, marginBottom: 4 },
  statValue: { fontSize: 18, fontWeight: '900', color: '#292524' },
  statSuffix: { fontSize: 10, fontWeight: '700', color: '#78716C' },
  statLabel: { fontSize: 10, fontWeight: '700', color: '#A8A29E', marginTop: 2, textAlign: 'center' },
});
