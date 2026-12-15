import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/Text';
import type { DownloadRow } from '@/db/schema';
import { formatGroups } from '@/features/catalog/chapters';
import { radius, spacing, usePalette } from '@/theme';

import { downloadRatio, downloadStatusLabel, formatBytes } from '../logic';
import { DownloadButton } from './DownloadButton';

interface Props {
  row: DownloadRow;
  label: string;
  onPress: (row: DownloadRow) => void;
  onLongPress: (row: DownloadRow) => void;
  onToggle: (row: DownloadRow) => void;
}

export const DownloadChapterRow = memo(function DownloadChapterRow({
  row,
  label,
  onPress,
  onLongPress,
  onToggle,
}: Props) {
  const palette = usePalette();
  const done = row.status === 'done';
  const failed = row.status === 'error';
  const meta = done
    ? `${formatGroups(row)} · ${row.totalPages} pages · ${formatBytes(row.bytes)}`
    : downloadStatusLabel(row);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}, ${meta}`}
      onPress={() => onPress(row)}
      onLongPress={() => onLongPress(row)}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: palette.surfaceAlt }]}
    >
      <View style={styles.main}>
        <Text numberOfLines={1} style={[styles.title, { color: palette.text }]}>
          {label}
        </Text>
        <Text
          numberOfLines={1}
          style={[styles.meta, { color: failed ? palette.danger : palette.textMuted }]}
        >
          {meta}
        </Text>
        {!done && (
          <View style={[styles.track, { backgroundColor: palette.surfaceAlt }]}>
            <View
              style={[
                styles.fill,
                {
                  width: `${downloadRatio(row) * 100}%`,
                  backgroundColor: failed ? palette.danger : palette.primary,
                  opacity: row.status === 'downloading' ? 1 : 0.5,
                },
              ]}
            />
          </View>
        )}
      </View>
      <DownloadButton download={row} onPress={() => onToggle(row)} />
    </Pressable>
  );
});

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingLeft: spacing.lg + 40 + spacing.md,
    paddingRight: spacing.lg,
    paddingVertical: spacing.sm + 2,
  },
  main: { flex: 1, gap: 3 },
  title: { fontSize: 14, fontWeight: '600' },
  meta: { fontSize: 12 },
  track: { height: 3, borderRadius: radius.sm, overflow: 'hidden', marginTop: 2 },
  fill: { height: '100%' },
});
