import { useEffect } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { radius, spacing, usePalette } from '@/theme';

/** Grey placeholder block that pulses while content loads. */
export function Skeleton({ style }: { style?: StyleProp<ViewStyle> }) {
  const palette = usePalette();
  const opacity = useSharedValue(1);

  useEffect(() => {
    opacity.value = withRepeat(withTiming(0.45, { duration: 700 }), -1, true);
    return () => cancelAnimation(opacity);
  }, [opacity]);

  const animated = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return <Animated.View style={[{ backgroundColor: palette.surfaceAlt }, styles.block, style, animated]} />;
}

/** Placeholder with the shape of a MangaCard (cover + two title lines). */
export function MangaCardSkeleton({ width }: { width?: number }) {
  return (
    <View style={[styles.card, width ? { width } : styles.flex]} accessibilityElementsHidden>
      <Skeleton style={styles.cover} />
      <Skeleton style={styles.line} />
      <Skeleton style={[styles.line, styles.short]} />
    </View>
  );
}

/** A horizontal row of card placeholders, for carousels. */
export function CarouselSkeleton({ width, count = 4 }: { width: number; count?: number }) {
  return (
    <View style={styles.row}>
      {Array.from({ length: count }, (_, index) => (
        <MangaCardSkeleton key={index} width={width} />
      ))}
    </View>
  );
}

/** A grid of card placeholders, for search results. */
export function GridSkeleton({ columns, rows = 3 }: { columns: number; rows?: number }) {
  return (
    <View style={styles.grid}>
      {Array.from({ length: rows }, (_, row) => (
        <View key={row} style={styles.gridRow}>
          {Array.from({ length: columns }, (_, column) => (
            <MangaCardSkeleton key={column} />
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  block: { borderRadius: radius.sm },
  flex: { flex: 1 },
  card: { gap: spacing.xs },
  cover: { aspectRatio: 2 / 3, borderRadius: radius.md },
  line: { height: 12, marginTop: 2 },
  short: { width: '60%' },
  row: { flexDirection: 'row', gap: spacing.md, paddingHorizontal: spacing.lg, overflow: 'hidden' },
  grid: { gap: spacing.lg, padding: spacing.sm },
  gridRow: { flexDirection: 'row', gap: spacing.sm },
});
