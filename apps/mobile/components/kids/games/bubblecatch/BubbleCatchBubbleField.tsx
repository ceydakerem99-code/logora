import { View, StyleSheet } from 'react-native';
import { BubbleCatchBubble, type BubbleLayout } from './BubbleCatchBubble';

interface BubbleCatchBubbleFieldProps {
  bubbles: BubbleLayout[];
  poppedId: string | null;
  wiggleId: string | null;
  onPopComplete?: () => void;
}

export function BubbleCatchBubbleField({ bubbles, poppedId, wiggleId, onPopComplete }: BubbleCatchBubbleFieldProps) {
  return (
    <View style={styles.field}>
      {bubbles.map((b) => (
        <BubbleCatchBubble
          key={b.id}
          bubble={b}
          popped={poppedId === b.id}
          wiggle={wiggleId === b.id}
          onPopComplete={b.id === poppedId ? onPopComplete : undefined}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    flex: 1,
    marginHorizontal: 8,
    marginTop: 8,
    minHeight: 320,
  },
});
