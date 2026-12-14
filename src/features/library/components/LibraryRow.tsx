import { Image } from 'expo-image';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/Text';
import { STATUS_LABELS } from '@/features/catalog/labels';
import { radius, spacing, usePalette } from '@/theme';

import type { LibraryRow as LibraryRowData } from '../hooks';
import { readingSummary } from '../logic';

interface Props {
  entry: LibraryRowData;
  onPress: (entry: LibraryRowData) => void;
  onLongPress: (entry: LibraryRowData) => void;
}

const relativeFormat = new Intl.RelativeTimeFormat('fr', { numeric: 'auto' });

function formatLastRead(time: number | null): string {
  if (time === null) return 'Pas encore commencé';
  const days = Math.round((time - Date.now()) / 86_400_000);
  if (days === 0) return 'Lu aujourd’hui';
  return `Lu ${relativeFormat.format(days, 'day')}`;
}

export const LibraryRow = memo(function LibraryRow({ entry, onPress, onLongPress }: Props) {
  const palette = usePalette();
  const summary = readingSummary(entry.readCount, entry.chapterCount);
  const hasNew = entry.newChapterCount > 0;
  const status = STATUS_LABELS[entry.status as keyof typeof STATUS_LABELS] ?? '';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${entry.title}, ${summary.read} chapitres lus sur ${summary.total}${
        hasNew ? `, ${entry.newChapterCount} nouveaux` : ''
      }`}
      accessibilityHint="Appui long pour retirer de la bibliothèque"
      onPress={() => onPress(entry)}
      onLongPress={() => onLongPress(entry)}
      style={({ pressed }) => [
        styles.row,
        { backgroundColor: pressed ? palette.surfaceAlt : palette.surface, borderColor: palette.border },
      ]}
    >
      <View>
        <Image
          source={entry.coverUrl ? { uri: entry.coverUrl } : null}
          recyclingKey={entry.mangaId}
          contentFit="cover"
          transition={150}
          cachePolicy="memory-disk"
          style={[styles.cover, { backgroundColor: palette.surfaceAlt }]}
        />
        {hasNew && (
          <View style={[styles.badge, { backgroundColor: palette.primary }]}>
            <Text style={[styles.badgeText, { color: palette.onPrimary }]}>
              {entry.newChapterCount > 99 ? '99+' : entry.newChapterCount}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.info}>
        <Text numberOfLines={2} style={[styles.title, { color: palette.text }]}>
          {entry.title}
        </Text>
        {hasNew ? (
          <Text style={[styles.newText, { color: palette.primary }]}>
            {entry.newChapterCount} nouveau{entry.newChapterCount > 1 ? 'x' : ''} chapitre
            {entry.newChapterCount > 1 ? 's' : ''}
          </Text>
        ) : (
          <Text numberOfLines={1} style={[styles.meta, { color: palette.textMuted }]}>
            {formatLastRead(entry.lastReadAt)}
            {status ? ` · ${status}` : ''}
          </Text>
        )}
        <View style={styles.progressRow}>
          <View style={[styles.track, { backgroundColor: palette.surfaceAlt }]}>
            <View
              style={[styles.fill, { backgroundColor: palette.primary, width: `${summary.ratio * 100}%` }]}
            />
          </View>
          <Text style={[styles.meta, { color: palette.textMuted }]}>
            {summary.read}/{summary.total}
          </Text>
        </View>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
  },
  cover: { width: 64, aspectRatio: 2 / 3, borderRadius: radius.sm },
  badge: {
    position: 'absolute',
    top: -6,
    right: -6,
    minWidth: 22,
    height: 22,
    paddingHorizontal: 5,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { fontSize: 11, fontWeight: '700', includeFontPadding: false },
  info: { flex: 1, gap: 4, justifyContent: 'center' },
  title: { fontSize: 15, fontWeight: '600', lineHeight: 20 },
  meta: { fontSize: 12 },
  newText: { fontSize: 12, fontWeight: '700' },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: 2 },
  track: { flex: 1, height: 4, borderRadius: 2, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 2 },
});
