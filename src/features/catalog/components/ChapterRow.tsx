import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/Text';

import type { Chapter } from '@/api/mangadex';
import { radius, spacing, usePalette } from '@/theme';

import { formatChapterLabel, formatGroups } from '../chapters';
import { languageBadge } from '../labels';

interface Props {
  chapter: Chapter;
  onPress?: (chapter: Chapter) => void;
}

const dateFormat = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });

export const ChapterRow = memo(function ChapterRow({ chapter, onPress }: Props) {
  const palette = usePalette();
  const label = formatChapterLabel(chapter);
  const groups = formatGroups(chapter);

  return (
    <Pressable
      onPress={onPress ? () => onPress(chapter) : undefined}
      accessibilityRole="button"
      accessibilityLabel={`${label}, ${groups}`}
      style={({ pressed }) => [
        styles.row,
        { borderBottomColor: palette.border },
        pressed && { backgroundColor: palette.surfaceAlt },
      ]}
    >
      <View style={styles.main}>
        <Text numberOfLines={1} style={[styles.title, { color: palette.text }]}>
          {label}
        </Text>
        <Text numberOfLines={1} style={[styles.meta, { color: palette.textMuted }]}>
          {groups} · Source : MangaDex
        </Text>
      </View>
      <View style={styles.side}>
        <Text style={[styles.badge, { color: palette.text, backgroundColor: palette.surfaceAlt }]}>
          {languageBadge(chapter.language)}
        </Text>
        <Text style={[styles.meta, { color: palette.textMuted }]}>
          {dateFormat.format(new Date(chapter.readableAt))}
        </Text>
      </View>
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
  badge: {
    fontSize: 11,
    fontWeight: '700',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.sm,
    overflow: 'hidden',
  },
});
