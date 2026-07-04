import { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { SPACING, RADIUS, SHADOW } from '@logora/shared/design';
import type { PaintRegion, PaintSubject } from './paintRoundUtils';

interface PaintWordsCanvasProps {
  subject: PaintSubject;
  paintedRegionIds: string[];
  currentRegionId?: string;
  fillingRegionId?: string;
}

export function PaintWordsCanvas({ subject, paintedRegionIds, currentRegionId, fillingRegionId }: PaintWordsCanvasProps) {
  return (
    <View style={[styles.wrap, SHADOW.card]}>
      <View style={styles.canvas}>
        <Text style={styles.subjectEmoji}>{subject.emoji}</Text>
        <Text style={styles.subjectLabel}>{subject.title}</Text>

        {subject.regions.map((region) => (
          <PaintRegionLayer
            key={region.id}
            region={region}
            painted={paintedRegionIds.includes(region.id)}
            isCurrent={currentRegionId === region.id}
            isFilling={fillingRegionId === region.id}
          />
        ))}
      </View>
    </View>
  );
}

function PaintRegionLayer({
  region,
  painted,
  isCurrent,
  isFilling,
}: {
  region: PaintRegion;
  painted: boolean;
  isCurrent: boolean;
  isFilling: boolean;
}) {
  const fill = useSharedValue(painted ? 1 : 0);
  const pulse = useSharedValue(1);

  useEffect(() => {
    if (painted || isFilling) {
      fill.value = withSpring(1, { damping: 12 });
    } else {
      fill.value = withTiming(0, { duration: 200 });
    }
  }, [painted, isFilling]);

  useEffect(() => {
    if (isCurrent && !painted) {
      pulse.value = withSpring(1.08);
    } else {
      pulse.value = withSpring(1);
    }
  }, [isCurrent, painted]);

  const anim = useAnimatedStyle(() => ({
    opacity: 0.35 + fill.value * 0.65,
    transform: [{ scale: pulse.value }],
    backgroundColor: fill.value > 0.5 ? region.color : region.grayColor,
  }));

  return (
    <Animated.View
      style={[
        styles.region,
        {
          top: region.top,
          left: region.left,
          width: region.width,
          height: region.height,
          borderRadius: region.borderRadius,
        },
        anim,
        isCurrent && !painted && styles.regionCurrent,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginHorizontal: SPACING.lg,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    borderWidth: 4,
    borderColor: '#FFFFFF',
    backgroundColor: '#FFFBEB',
  },
  canvas: {
    minHeight: 280,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xl,
  },
  subjectEmoji: { fontSize: 100, opacity: 0.35 },
  subjectLabel: {
    position: 'absolute',
    bottom: SPACING.md,
    fontSize: 14,
    fontWeight: '900',
    color: '#78716C',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  region: {
    position: 'absolute',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.5)',
  },
  regionCurrent: {
    borderColor: '#FFD93D',
    borderWidth: 3,
  },
});
