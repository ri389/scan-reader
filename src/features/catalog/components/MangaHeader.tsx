import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/Text';

import type { Chapter, Manga } from '@/api/mangadex';
import { Chip } from '@/components/Chip';
import { CoverImage } from '@/components/CoverImage';
import { SourceNotice } from '@/components/SourceNotice';
import { radius, spacing, usePalette } from '@/theme';

import { formatChapterLabel } from '../chapters';
import { languageLabel, STATUS_LABELS } from '../labels';

interface Props {
  manga: Manga;
  /** Null while the chapter list loads. */
  chapterCount: number | null;
  /** Chapter the main button opens (first chapter, or the one in progress). */
  resumeChapter?: Chapter;
  resumeLabel?: string;
  onResume?: (chapter: Chapter) => void;
  isFollowed?: boolean;
  onToggleFollow?: () => void;
  onDownloadMenu?: () => void;
}

export function MangaHeader({
  manga,
  chapterCount,
  resumeChapter,
  resumeLabel,
  onResume,
  isFollowed = false,
  onToggleFollow,
  onDownloadMenu,
}: Props) {
  const palette = usePalette();
  const [expanded, setExpanded] = useState(false);
  const people = [...new Set([...manga.authors, ...manga.artists])].join(', ');

  return (
    <View style={styles.container}>
      <View style={styles.top}>
        <CoverImage mangaId={manga.id} fileName={manga.coverFileName} size={512} style={styles.cover} />
        <View style={styles.info}>
          <Text accessibilityRole="header" style={[styles.title, { color: palette.text }]}>
            {manga.title}
          </Text>
          {people ? <Text style={[styles.muted, { color: palette.textMuted }]}>{people}</Text> : null}
          <Text style={[styles.muted, { color: palette.textMuted }]}>
            {STATUS_LABELS[manga.status]}
            {manga.year ? ` · ${manga.year}` : ''}
          </Text>
          <SourceNotice />
        </View>
      </View>

      <View style={styles.actions}>
        {resumeChapter && onResume && (
          <Pressable
            accessibilityRole="button"
            onPress={() => onResume(resumeChapter)}
            style={({ pressed }) => [
              styles.resume,
              { backgroundColor: palette.primary, opacity: pressed ? 0.8 : 1 },
            ]}
          >
            <Text numberOfLines={1} style={[styles.resumeCaption, { color: palette.onPrimary }]}>
              {resumeLabel ?? 'Commencer la lecture'}
            </Text>
            <Text numberOfLines={1} style={[styles.resumeText, { color: palette.onPrimary }]}>
              {formatChapterLabel({ ...resumeChapter, title: null })}
            </Text>
          </Pressable>
        )}
        {onToggleFollow && (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: isFollowed }}
            accessibilityLabel={isFollowed ? 'Ne plus suivre' : 'Suivre'}
            onPress={onToggleFollow}
            style={({ pressed }) => [
              styles.follow,
              {
                borderColor: palette.primary,
                backgroundColor: isFollowed ? palette.surfaceAlt : 'transparent',
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <Ionicons name={isFollowed ? 'bookmark' : 'bookmark-outline'} size={18} color={palette.primary} />
            <Text style={[styles.followText, { color: palette.primary }]}>
              {isFollowed ? 'Suivi' : 'Suivre'}
            </Text>
          </Pressable>
        )}
        {onDownloadMenu && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Télécharger des chapitres"
            onPress={onDownloadMenu}
            style={({ pressed }) => [
              styles.iconButton,
              { borderColor: palette.primary, opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <Ionicons name="arrow-down-circle-outline" size={22} color={palette.primary} />
          </Pressable>
        )}
      </View>

      {manga.description ? (
        <Pressable onPress={() => setExpanded((v) => !v)} accessibilityRole="button">
          <Text numberOfLines={expanded ? undefined : 4} style={[styles.description, { color: palette.text }]}>
            {manga.description}
          </Text>
          <Text style={{ color: palette.primary, fontWeight: '600' }}>{expanded ? 'Réduire' : 'Lire plus'}</Text>
        </Pressable>
      ) : null}

      <View style={styles.chips}>
        {manga.tags
          .filter((tag) => tag.group === 'genre')
          .map((tag) => (
            <Chip key={tag.id} label={tag.name} />
          ))}
      </View>

      <Text style={[styles.muted, { color: palette.textMuted }]}>
        Langues disponibles : {manga.availableLanguages.map(languageLabel).join(', ') || '—'}
      </Text>

      <Text style={[styles.section, { color: palette.text }]}>
        {chapterCount === null
          ? 'Chapitres'
          : chapterCount === 0
            ? 'Aucun chapitre'
            : `${chapterCount} chapitre${chapterCount > 1 ? 's' : ''}`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.lg, gap: spacing.md },
  top: { flexDirection: 'row', gap: spacing.lg },
  cover: { width: 120, borderRadius: radius.md },
  info: { flex: 1, gap: spacing.xs },
  title: { fontSize: 20, fontWeight: '700' },
  muted: { fontSize: 13 },
  actions: { flexDirection: 'row', gap: spacing.sm },
  resume: {
    flex: 1,
    borderRadius: radius.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resumeCaption: { fontSize: 11, fontWeight: '500', opacity: 0.9 },
  follow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1.5,
    minHeight: 44,
  },
  followText: { fontSize: 14, fontWeight: '700' },
  iconButton: {
    width: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    borderWidth: 1.5,
    minHeight: 44,
  },
  resumeText: { fontSize: 15, fontWeight: '700', lineHeight: 20 },
  description: { fontSize: 14, lineHeight: 20 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  section: { fontSize: 17, fontWeight: '700', marginTop: spacing.sm },
});
