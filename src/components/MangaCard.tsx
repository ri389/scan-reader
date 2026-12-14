import { Link } from 'expo-router';
import { memo } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import type { Manga } from '@/api/mangadex';
import { spacing, usePalette } from '@/theme';

import { CoverImage } from './CoverImage';

interface Props {
  manga: Pick<Manga, 'id' | 'title' | 'coverFileName'>;
  width?: number;
}

export const MangaCard = memo(function MangaCard({ manga, width }: Props) {
  const palette = usePalette();
  return (
    <Link href={{ pathname: '/manga/[id]', params: { id: manga.id } }} asChild>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={manga.title}
        style={({ pressed }) => [styles.card, width ? { width } : styles.flex, pressed && styles.pressed]}
      >
        <CoverImage mangaId={manga.id} fileName={manga.coverFileName} />
        <Text numberOfLines={2} style={[styles.title, { color: palette.text }]}>
          {manga.title}
        </Text>
      </Pressable>
    </Link>
  );
});

const styles = StyleSheet.create({
  card: { gap: spacing.xs },
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  title: { fontSize: 13, fontWeight: '600', lineHeight: 17 },
});
