import { useEffect } from 'react';
import { View, Text, ScrollView, SafeAreaView, Pressable, Switch, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useChildStore } from '../../stores/childStore';
import { useParentControlStore } from '../../stores/parentControlStore';
import { KIDS_GAMES } from '../../lib/kids/games';
import { STORY_CHAPTERS } from '../../lib/kids/story/chapters';
import { COLORS } from '@logora/shared/constants';
import type { GameId } from '../../lib/kids/games';
import type { WorldId } from '../../lib/kids/worlds';

export default function ContentControlScreen() {
  const router = useRouter();
  const { activeChild } = useChildStore();
  const { loadForChild, getSettings, updateContentControl, toggleGameLock, toggleWorldLock, updateSafeMode } = useParentControlStore();

  useEffect(() => {
    if (activeChild) loadForChild(activeChild.id);
  }, [activeChild?.id]);

  if (!activeChild) return null;
  const settings = getSettings(activeChild.id);
  const cc = settings.contentControl;
  const sm = settings.safeMode;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.back}>
          <Ionicons name="arrow-back" size={22} color="#374151" />
        </Pressable>
        <Text style={styles.title}>İçerik Kontrolü</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>🛡️ Güvenli Mod</Text>
          {[
            { key: 'enabled', label: 'Güvenli mod aktif' },
            { key: 'blockExternalLinks', label: 'Dış bağlantıları engelle' },
            { key: 'blockDirectPurchases', label: 'Doğrudan satın almayı engelle' },
            { key: 'blockUnsafeChat', label: 'Güvensiz sohbeti engelle' },
            { key: 'requireParentApproval', label: 'Ebeveyn onayı gerekli' },
          ].map(({ key, label }) => (
            <View key={key} style={styles.toggleRow}>
              <Text style={styles.toggleLabel}>{label}</Text>
              <Switch
                value={(sm as any)[key]}
                onValueChange={(v) => updateSafeMode(activeChild.id, { [key]: v })}
                trackColor={{ false: '#E5E7EB', true: COLORS.primaryLight }}
                thumbColor={(sm as any)[key] ? COLORS.primary : '#fff'}
              />
            </View>
          ))}
        </View>

        <Text style={styles.section}>Mini Oyunlar</Text>
        {KIDS_GAMES.map((game) => {
          const locked = cc.lockedGames.includes(game.id as GameId);
          return (
            <View key={game.id} style={styles.itemRow}>
              <Text style={styles.itemEmoji}>{game.emoji}</Text>
              <Text style={styles.itemLabel}>{game.title}</Text>
              <Switch
                value={!locked}
                onValueChange={(v) => toggleGameLock(activeChild.id, game.id as GameId, !v)}
                trackColor={{ false: '#E5E7EB', true: COLORS.success + '80' }}
                thumbColor={!locked ? COLORS.success : '#fff'}
              />
            </View>
          );
        })}

        <Text style={styles.section}>Dünyalar</Text>
        {STORY_CHAPTERS.map((ch) => {
          const locked = cc.lockedWorlds.includes(ch.worldId as WorldId);
          return (
            <View key={ch.worldId} style={styles.itemRow}>
              <Text style={styles.itemEmoji}>{ch.crystalEmoji}</Text>
              <Text style={styles.itemLabel}>{ch.title}</Text>
              <Switch
                value={!locked}
                onValueChange={(v) => toggleWorldLock(activeChild.id, ch.worldId as WorldId, !v)}
                trackColor={{ false: '#E5E7EB', true: COLORS.success + '80' }}
                thumbColor={!locked ? COLORS.success : '#fff'}
              />
            </View>
          );
        })}

        <View style={styles.card}>
          <View style={styles.toggleRow}>
            <Text style={styles.toggleLabel}>Hikaye ilerlemesi</Text>
            <Switch
              value={!cc.storyProgressionLocked}
              onValueChange={(v) => updateContentControl(activeChild.id, { storyProgressionLocked: !v })}
            />
          </View>
          <View style={styles.toggleRow}>
            <Text style={styles.toggleLabel}>Ödül Adası</Text>
            <Switch
              value={!cc.rewardIslandLocked}
              onValueChange={(v) => updateContentControl(activeChild.id, { rewardIslandLocked: !v })}
            />
          </View>
          <View style={styles.toggleRow}>
            <Text style={styles.toggleLabel}>Sponsor ödülleri göster</Text>
            <Switch
              value={cc.sponsorRewardsVisible}
              onValueChange={(v) => updateContentControl(activeChild.id, { sponsorRewardsVisible: v })}
            />
          </View>
          <View style={styles.toggleRow}>
            <Text style={styles.toggleLabel}>Topluluk erişimi</Text>
            <Switch
              value={cc.communityAccess}
              onValueChange={(v) => updateContentControl(activeChild.id, { communityAccess: v })}
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F9FAFB' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  back: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 18, fontWeight: 'bold', color: '#111827' },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: '#F3F4F6' },
  cardTitle: { fontSize: 16, fontWeight: '700', color: '#374151', marginBottom: 12 },
  section: { fontSize: 14, fontWeight: '700', color: '#374151', marginBottom: 8, marginTop: 8 },
  toggleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#F9FAFB' },
  toggleLabel: { fontSize: 14, color: '#374151', flex: 1 },
  itemRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 12, padding: 12, marginBottom: 6, borderWidth: 1, borderColor: '#F3F4F6' },
  itemEmoji: { fontSize: 22, marginRight: 10 },
  itemLabel: { flex: 1, fontSize: 14, fontWeight: '600', color: '#374151' },
});
