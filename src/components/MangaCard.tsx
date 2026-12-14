import { router } from 'expo-router';
import { memo } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { Text } from '@/components/Text';

import type { Manga } from '@/api/mangadex';
import { spacing, usePalette } from '@/theme';

import { CoverImage } from './CoverImage';

interface Props {
  manga: Pick<Manga, 'id' | 'title' | 'coverFileName'>;
  /** Fixed width (carousels); without it the card fills its cell (grids). */
  width?: number;
}

export const MangaCard = memo(function MangaCard({ manga, width }: Props) {
  const palette = usePalette();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={manga.title}
      onPress={() => router.push({ pathname: '/manga/[id]', params: { id: manga.id } })}
      style={({ pressed }) => [styles.card, width ? { width } : styles.flex, pressed && styles.pressed]}
    >
      <CoverImage mangaId={manga.id} fileName={manga.coverFileName} style={styles.cover} />
      <Text numberOfLines={2} style={[styles.title, { color: palette.text }]}>
        {manga.title}
      </Text>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: { gap: spacing.xs },
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  cover: { width: '100%' },
  title: { fontSize: 13, fontWeight: '600', lineHeight: 17 },
});
