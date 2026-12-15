import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/Text';

import type { Chapter } from '@/api/mangadex';
import type { DownloadRow } from '@/db/schema';
import { DownloadButton } from '@/features/downloads/components/DownloadButton';
import { chapterProgressLabel, type ProgressLike } from '@/features/library/logic';
import { radius, spacing, usePalette } from '@/theme';

import { formatChapterLabel, formatGroups } from '../chapters';
import { languageBadge } from '../labels';

interface Props {
  chapter: Chapter;
  onPress?: (chapter: Chapter) => void;
  onLongPress?: (chapter: Chapter) => void;
  progress?: ProgressLike;
  download?: DownloadRow;
  /** Shows the download button when provided. */
  onDownloadPress?: (chapter: Chapter) => void;
}

const dateFormat = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });

export const ChapterRow = memo(function ChapterRow({
  chapter,
  onPress,
  onLongPress,
  progress,
  download,
  onDownloadPress,
}: Props) {
  const palette = usePalette();
  const label = formatChapterLabel(chapter);
  const groups = formatGroups(chapter);
  const read = progress?.completed ?? false;
  const status = chapterProgressLabel(progress);

  return (
    <Pressable
      onPress={onPress ? () => onPress(chapter) : undefined}
      onLongPress={onLongPress ? () => onLongPress(chapter) : undefined}
      accessibilityRole="button"
      accessibilityLabel={`${label}, ${groups}${status ? `, ${status}` : ''}`}
      accessibilityHint={onLongPress ? 'Appui long pour marquer comme lu ou non lu' : undefined}
      style={({ pressed }) => [
        styles.row,
        { borderBottomColor: palette.border },
        pressed && { backgroundColor: palette.surfaceAlt },
      ]}
    >
      <View style={[styles.main, read && styles.read]}>
        <Text numberOfLines={1} style={[styles.title, { color: palette.text }]}>
          {label}
        </Text>
        <Text numberOfLines={1} style={[styles.meta, { color: palette.textMuted }]}>
          {groups} · Source : MangaDex
        </Text>
        {status && !read ? (
          <Text style={[styles.status, { color: palette.primary }]}>{status}</Text>
        ) : null}
      </View>
      <View style={[styles.side, read && styles.read]}>
        <Text style={[styles.badge, { color: palette.text, backgroundColor: palette.surfaceAlt }]}>
          {languageBadge(chapter.language)}
        </Text>
        <Text style={[styles.meta, { color: palette.textMuted }]}>
          {dateFormat.format(new Date(chapter.readableAt))}
        </Text>
      </View>
      {onDownloadPress && !chapter.externalUrl ? (
        <DownloadButton download={download} onPress={() => onDownloadPress(chapter)} />
      ) : null}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  main: { flex: 1, gap: 2 },
  side: { alignItems: 'flex-end', gap: 4 },
  title: { fontSize: 15, fontWeight: '600' },
  meta: { fontSize: 12 },
  status: { fontSize: 12, fontWeight: '600' },
  read: { opacity: 0.45 },
  badge: {
    fontSize: 11,
    fontWeight: '700',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.sm,
    overflow: 'hidden',
  },
});
