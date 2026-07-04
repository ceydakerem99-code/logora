import { View, Text, StyleSheet, Modal, ScrollView, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { LogoraButton } from '../../ui/LogoraButton';
import { LogoraProgressBar } from '../../ui/LogoraProgressBar';
import { SPACING, RADIUS, SHADOW } from '@logora/shared/design';
import type { KidsWorld, WorldId } from '../../../lib/kids/worlds';
import { DIFFICULTY_LABELS } from '../../../lib/kids/worlds';
import type { KidsGameDefinition } from '../../../lib/kids/games';
import { getChestsForWorld, getQuestsForWorld } from '../../../lib/kids/hiddenRewards';

function getWorldDescription(world: KidsWorld): string {
  return `${world.storyBeat} — ${world.purpose}.`;
}

interface WorldMapExpandSheetProps {
  visible: boolean;
  world: KidsWorld | null;
  progressPercent: number;
  games: KidsGameDefinition[];
  bossDefeated: boolean;
  hiddenChestsFound: number;
  hiddenChestsTotal: number;
  locked: boolean;
  onClose: () => void;
  onEnter: () => void;
}

export function WorldMapExpandSheet({
  visible,
  world,
  progressPercent,
  games,
  bossDefeated,
  hiddenChestsFound,
  hiddenChestsTotal,
  locked,
  onClose,
  onEnter,
}: WorldMapExpandSheetProps) {
  if (!world) return null;

  const sideQuests = getQuestsForWorld(world.id);
  const description = getWorldDescription(world);
  const isBossWorld = world.isBossWorld;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
          <LinearGradient colors={[world.skyColors[0], world.skyColors[1], '#FFFFFF']} style={styles.sheetGradient}>
            <View style={styles.handle} />

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
              <View style={styles.headerRow}>
                <Text style={styles.emoji}>{world.emoji}</Text>
                <View style={styles.headerText}>
                  <Text style={styles.title}>{world.title}</Text>
                  <Text style={styles.subtitle}>{world.subtitle}</Text>
                </View>
                <Pressable onPress={onClose} hitSlop={12}>
                  <Ionicons name="close-circle" size={28} color="#64748B" />
                </Pressable>
              </View>

              <Text style={styles.description}>{description}</Text>

              <View style={styles.difficultyPill}>
                <Text style={styles.difficultyText}>{DIFFICULTY_LABELS[world.difficulty]}</Text>
              </View>

              <View style={styles.section}>
                <Text style={styles.sectionTitle}>İlerleme</Text>
                <LogoraProgressBar progress={progressPercent / 100} mode="child" />
                <Text style={styles.progressLabel}>%{progressPercent} tamamlandı</Text>
              </View>

              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Mini Oyunlar</Text>
                {games.length === 0 ? (
                  <Text style={styles.emptyText}>Hazine ve sürprizler seni bekliyor!</Text>
                ) : (
                  games.map((g) => (
                    <View key={g.id} style={styles.gameRow}>
                      <Text style={styles.gameEmoji}>{g.emoji}</Text>
                      <View style={styles.gameInfo}>
                        <Text style={styles.gameTitle}>{g.title}</Text>
                        <Text style={styles.gameDesc} numberOfLines={1}>{g.description}</Text>
                      </View>
                      <Ionicons name="play-circle" size={22} color="#6C63FF" />
                    </View>
                  ))
                )}
              </View>

              {isBossWorld && (
                <View style={[styles.section, styles.bossSection]}>
                  <Text style={styles.sectionTitle}>Boss Durumu</Text>
                  <View style={styles.bossRow}>
                    <Text style={styles.bossEmoji}>👹</Text>
                    <View style={styles.bossInfo}>
                      <Text style={styles.bossName}>Bulmaca Koruyucusu</Text>
                      <Text style={[styles.bossStatus, bossDefeated ? styles.bossWin : styles.bossPending]}>
                        {bossDefeated ? 'Yenildi!' : 'Meydan okuma bekliyor'}
                      </Text>
                    </View>
                  </View>
                </View>
              )}

              <View style={styles.statsRow}>
                <View style={styles.statCard}>
                  <Text style={styles.statEmoji}>📦</Text>
                  <Text style={styles.statValue}>{hiddenChestsFound}/{hiddenChestsTotal}</Text>
                  <Text style={styles.statLabel}>Gizli Sandık</Text>
                </View>
                <View style={styles.statCard}>
                  <Text style={styles.statEmoji}>⭐</Text>
                  <Text style={styles.statValue}>{sideQuests.length}</Text>
                  <Text style={styles.statLabel}>Yan Görev</Text>
                </View>
              </View>

              <LogoraButton
                label={locked ? 'Dünya Kilitli' : 'Dünyaya Gir'}
                onPress={onEnter}
                disabled={locked}
                fullWidth
                size="lg"
                mode="child"
                style={styles.enterBtn}
              />
            </ScrollView>
          </LinearGradient>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.45)', justifyContent: 'flex-end' },
  sheet: { maxHeight: '88%', borderTopLeftRadius: RADIUS.xl, borderTopRightRadius: RADIUS.xl, overflow: 'hidden' },
  sheetGradient: { borderTopLeftRadius: RADIUS.xl, borderTopRightRadius: RADIUS.xl },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: 'rgba(0,0,0,0.15)', alignSelf: 'center', marginTop: SPACING.sm, marginBottom: SPACING.md },
  content: { paddingHorizontal: SPACING.lg, paddingBottom: SPACING.xxl },
  headerRow: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.md, marginBottom: SPACING.md },
  emoji: { fontSize: 44 },
  headerText: { flex: 1 },
  title: { fontSize: 22, fontWeight: '900', color: '#1E293B' },
  subtitle: { fontSize: 13, fontWeight: '600', color: '#64748B', marginTop: 2 },
  description: { fontSize: 14, lineHeight: 21, color: '#334155', marginBottom: SPACING.sm },
  difficultyPill: {
    alignSelf: 'flex-start',
    backgroundColor: '#EDE9FE',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: SPACING.lg,
  },
  difficultyText: { fontSize: 12, fontWeight: '800', color: '#6C63FF' },
  section: { marginBottom: SPACING.lg },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: '#1E293B', marginBottom: SPACING.sm },
  progressLabel: { fontSize: 12, fontWeight: '700', color: '#64748B', marginTop: SPACING.xs, textAlign: 'right' },
  emptyText: { fontSize: 13, color: '#94A3B8', fontStyle: 'italic' },
  gameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    ...SHADOW.soft,
  },
  gameEmoji: { fontSize: 28, marginRight: SPACING.md },
  gameInfo: { flex: 1 },
  gameTitle: { fontSize: 14, fontWeight: '800', color: '#1E293B' },
  gameDesc: { fontSize: 11, color: '#64748B', marginTop: 2 },
  bossSection: { backgroundColor: '#FEF3C7', borderRadius: RADIUS.lg, padding: SPACING.md },
  bossRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  bossEmoji: { fontSize: 36 },
  bossInfo: { flex: 1 },
  bossName: { fontSize: 15, fontWeight: '800', color: '#92400E' },
  bossStatus: { fontSize: 13, fontWeight: '700', marginTop: 2 },
  bossWin: { color: '#059669' },
  bossPending: { color: '#D97706' },
  statsRow: { flexDirection: 'row', gap: SPACING.md, marginBottom: SPACING.lg },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    alignItems: 'center',
    ...SHADOW.soft,
  },
  statEmoji: { fontSize: 24 },
  statValue: { fontSize: 18, fontWeight: '900', color: '#6C63FF', marginTop: 4 },
  statLabel: { fontSize: 10, fontWeight: '700', color: '#64748B', marginTop: 2, textAlign: 'center' },
  enterBtn: { marginTop: SPACING.sm },
});
