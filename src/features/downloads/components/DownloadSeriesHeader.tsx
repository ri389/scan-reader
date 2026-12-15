import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/Text';
import { radius, spacing, usePalette } from '@/theme';

import { type DownloadGroup, formatBytes } from '../logic';

interface Props {
  group: DownloadGroup;
  onPress: (group: DownloadGroup) => void;
}

export const DownloadSeriesHeader = memo(function DownloadSeriesHeader({ group, onPress }: Props) {
  const palette = usePalette();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${group.title}, options`}
      onPress={() => onPress(group)}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: palette.surfaceAlt }]}
    >
      <Image
        source={group.coverUrl ? { uri: group.coverUrl } : null}
        recyclingKey={group.mangaId}
        contentFit="cover"
        cachePolicy="memory-disk"
        style={[styles.cover, { backgroundColor: palette.surfaceAlt }]}
      />
      <View style={styles.info}>
        <Text numberOfLines={2} style={[styles.title, { color: palette.text }]}>
          {group.title}
        </Text>
        <Text style={[styles.meta, { color: palette.textMuted }]}>
          {group.done}/{group.rows.length} téléchargé{group.done > 1 ? 's' : ''} · {formatBytes(group.bytes)}
        </Text>
      </View>
      <Ionicons name="ellipsis-horizontal" size={20} color={palette.textMuted} />
    </Pressable>
  );
});

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
  },
  cover: { width: 40, aspectRatio: 2 / 3, borderRadius: radius.sm },
  info: { flex: 1, gap: 2 },
  title: { fontSize: 16, fontWeight: '700' },
  meta: { fontSize: 12 },
});
