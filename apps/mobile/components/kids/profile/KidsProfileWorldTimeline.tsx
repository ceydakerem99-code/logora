import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SPACING, RADIUS } from '@logora/shared/design';
import type { WorldTimelineItem } from './profileUtils';

interface KidsProfileWorldTimelineProps {
  items: WorldTimelineItem[];
}

export function KidsProfileWorldTimeline({ items }: KidsProfileWorldTimelineProps) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.sectionTitle}>Dünya Geçmişi</Text>
      <View style={styles.timeline}>
        {items.map((item, index) => (
          <View key={item.worldId} style={styles.row}>
            <View style={styles.lineCol}>
              <View style={[styles.dot, item.status === 'completed' && { backgroundColor: item.accentColor }]}>
                <Text style={styles.dotEmoji}>{item.status === 'locked' ? '🔒' : item.emoji}</Text>
              </View>
              {index < items.length - 1 && <View style={[styles.line, item.status === 'completed' && { backgroundColor: item.accentColor }]} />}
            </View>
            <View style={styles.content}>
              <Text style={styles.worldName}>{item.title}</Text>
              <Text style={styles.worldStatus}>
                {item.status === 'completed' ? '✓ Tamamlandı' : item.status === 'in_progress' ? 'Devam ediyor...' : 'Henüz açılmadı'}
              </Text>
              {item.status === 'completed' && (
                <LinearGradient colors={[`${item.accentColor}44`, 'transparent']} style={styles.completedGlow} />
              )}
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.lg,
    backgroundColor: '#FFFFFFEE',
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 2,
    borderColor: '#BBF7D0',
  },
  sectionTitle: { fontSize: 16, fontWeight: '900', color: '#047857', marginBottom: SPACING.md },
  timeline: { gap: 0 },
  row: { flexDirection: 'row', minHeight: 64 },
  lineCol: { width: 44, alignItems: 'center' },
  dot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
    zIndex: 2,
  },
  dotEmoji: { fontSize: 16 },
  line: {
    width: 3,
    flex: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: -2,
  },
  content: {
    flex: 1,
    paddingBottom: SPACING.md,
    paddingLeft: SPACING.sm,
    position: 'relative',
  },
  worldName: { fontSize: 14, fontWeight: '900', color: '#1F2937' },
  worldStatus: { fontSize: 11, fontWeight: '700', color: '#6B7280', marginTop: 2 },
  completedGlow: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 8,
    borderRadius: RADIUS.md,
    zIndex: -1,
  },
});
