import { FlashList } from '@shopify/flash-list';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { memo, useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/Text';
import { radius, spacing, usePalette } from '@/theme';

import { useLibrary, type LibraryRow } from '../hooks';
import { continueReading, readingSummary } from '../logic';

const CARD_WIDTH = 120;

/** Home row with the followed series the user is reading. Hidden when empty. */
export function ContinueReading() {
  const palette = usePalette();
  const { rows } = useLibrary('recent');
  const items = useMemo(() => continueReading(rows), [rows]);

  if (items.length === 0) return null;

  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={[styles.heading, { color: palette.text }]}>
        Reprendre la lecture
      </Text>
      <FlashList
        horizontal
        data={items}
        keyExtractor={(item) => item.mangaId}
        renderItem={({ item }) => <ContinueCard entry={item} />}
        ItemSeparatorComponent={Separator}
        contentContainerStyle={styles.list}
        showsHorizontalScrollIndicator={false}
      />
    </View>
  );
}

const ContinueCard = memo(function ContinueCard({ entry }: { entry: LibraryRow }) {
  const palette = usePalette();
  const summary = readingSummary(entry.readCount, entry.chapterCount);
  const hasNew = entry.newChapterCount > 0;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${entry.title}, ${summary.read} chapitres lus sur ${summary.total}`}
      onPress={() => router.push({ pathname: '/manga/[id]', params: { id: entry.mangaId } })}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={[styles.coverFrame, { backgroundColor: palette.surfaceAlt }]}>
        <Image
          source={entry.coverUrl ? { uri: entry.coverUrl } : null}
          recyclingKey={entry.mangaId}
          contentFit="cover"
          transition={150}
          cachePolicy="memory-disk"
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.track}>
          <View style={[styles.fill, { backgroundColor: palette.primary, width: `${summary.ratio * 100}%` }]} />
        </View>
        {hasNew && (
          <View style={[styles.badge, { backgroundColor: palette.primary }]}>
            <Text style={[styles.badgeText, { color: palette.onPrimary }]}>
              {entry.newChapterCount > 99 ? '99+' : `+${entry.newChapterCount}`}
            </Text>
          </View>
        )}
      </View>
      <Text numberOfLines={1} style={[styles.title, { color: palette.text }]}>
        {entry.title}
      </Text>
      <Text numberOfLines={1} style={[styles.meta, { color: hasNew ? palette.primary : palette.textMuted }]}>
        {hasNew
          ? `${entry.newChapterCount} nouveau${entry.newChapterCount > 1 ? 'x' : ''}`
          : `${summary.read}/${summary.total} lus`}
      </Text>
    </Pressable>
  );
});

const Separator = () => <View style={{ width: spacing.md }} />;

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
  heading: { fontSize: 20, fontWeight: '700', paddingHorizontal: spacing.lg },
  list: { paddingHorizontal: spacing.lg },
  card: { width: CARD_WIDTH, gap: 2 },
  pressed: { opacity: 0.7 },
  coverFrame: { aspectRatio: 2 / 3, borderRadius: radius.md, overflow: 'hidden', marginBottom: 2 },
  track: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 4,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  fill: { height: '100%' },
  badge: {
    position: 'absolute',
    top: 6,
    right: 6,
    paddingHorizontal: 6,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { fontSize: 11, fontWeight: '700' },
  title: { fontSize: 13, fontWeight: '600' },
  meta: { fontSize: 12, fontWeight: '500' },
});
