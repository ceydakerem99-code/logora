import { View, Text, StyleSheet, Pressable } from 'react-native';
import type { CustomizeItemView } from './mascotCustomizeUtils';

interface MascotCustomizeCarouselProps {
  items: CustomizeItemView[];
  selectedId: string | null;
  equippedId?: string;
  onSelect: (item: CustomizeItemView) => void;
}

export function MascotCustomizeCarousel({ items, selectedId, equippedId, onSelect }: MascotCustomizeCarouselProps) {
  if (items.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>Bu maskot için henüz eşya yok.</Text>
      </View>
    );
  }

  return (
    <View style={styles.row}>
      {items.map((item) => (
        <CarouselCard
          key={item.id}
          item={item}
          selected={selectedId === item.id}
          equipped={equippedId === item.id}
          onPress={() => onSelect(item)}
        />
      ))}
    </View>
  );
}

function CarouselCard({
  item,
  selected,
  equipped,
  onPress,
}: {
  item: CustomizeItemView;
  selected: boolean;
  equipped: boolean;
  onPress: () => void;
}) {
  const locked = !item.unlocked;
  const hasSwatch = item.swatchColors && item.swatchColors.length > 0;

  return (
    <Pressable onPress={onPress} style={[styles.cardWrap, selected && styles.cardSelectedBorder]}>
      <View style={[styles.card, locked && styles.cardLocked, item.unlocked && styles.cardUnlocked]}>
        {hasSwatch ? (
          <View style={styles.swatchRow}>
            {item.swatchColors!.map((color, i) => (
              <View key={i} style={[styles.swatch, { backgroundColor: color }]} />
            ))}
          </View>
        ) : (
          <Text style={[styles.emoji, locked && styles.emojiLocked]}>
            {locked && !item.levelLocked ? '🔒' : item.emoji}
          </Text>
        )}
        <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
        {equipped && <Text style={styles.equippedTag}>Seçili</Text>}
        {locked && (
          <View style={styles.pricePill}>
            <Text style={styles.priceText}>
              {item.levelLocked ? `Sv.${item.unlockLevel}` : `${item.cost} 🪙`}
            </Text>
          </View>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    gap: 10,
    justifyContent: 'center',
  },
  empty: { padding: 24, alignItems: 'center' },
  emptyText: { fontSize: 12, fontWeight: '600', color: '#9CA3AF', fontStyle: 'italic' },
  cardWrap: { position: 'relative' },
  cardSelected: { transform: [{ scale: 1.04 }] },
  card: {
    width: 88,
    minHeight: 108,
    borderRadius: 18,
    backgroundColor: '#FFFFFFEE',
    alignItems: 'center',
    padding: 10,
    borderWidth: 2,
    borderColor: '#E9D5FF',
  },
  cardUnlocked: { borderColor: '#C4B5FD', backgroundColor: '#FAF5FF' },
  cardLocked: { backgroundColor: '#F3F4F6', opacity: 0.88 },
  cardSelectedBorder: { borderColor: '#8B5CF6', borderWidth: 3 },
  swatchRow: { flexDirection: 'row', gap: 4, marginBottom: 8, marginTop: 4 },
  swatch: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: '#FFFFFF' },
  emoji: { fontSize: 32, marginBottom: 6 },
  emojiLocked: { opacity: 0.65 },
  name: { fontSize: 10, fontWeight: '800', color: '#5B21B6', textAlign: 'center' },
  equippedTag: {
    marginTop: 6,
    fontSize: 9,
    fontWeight: '900',
    color: '#059669',
    textTransform: 'uppercase',
  },
  pricePill: {
    marginTop: 6,
    backgroundColor: '#EDE9FE',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  priceText: { fontSize: 9, fontWeight: '900', color: '#7C3AED' },
});
