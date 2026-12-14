import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/Text';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Chapter } from '@/api/mangadex';
import { formatChapterLabel, formatGroups } from '@/features/catalog/chapters';
import type { ReadingDirection, ReadingMode } from '@/features/settings/store';

interface Props {
  mangaTitle: string | undefined;
  chapter: Chapter | undefined;
  page: number;
  pageCount: number;
  mode: ReadingMode;
  direction: ReadingDirection;
  previous: Chapter | undefined;
  next: Chapter | undefined;
  onBack: () => void;
  onToggleMode: () => void;
  onToggleDirection: () => void;
  onOpenChapter: (chapter: Chapter) => void;
}

export function ReaderOverlay({
  mangaTitle,
  chapter,
  page,
  pageCount,
  mode,
  direction,
  previous,
  next,
  onBack,
  onToggleMode,
  onToggleDirection,
  onOpenChapter,
}: Props) {
  const insets = useSafeAreaInsets();
  const pageLabel = page >= pageCount ? 'Fin' : `${page + 1} / ${pageCount}`;

  return (
    <>
      <View style={[styles.bar, styles.top, { paddingTop: insets.top + 8 }]}>
        <IconButton name="chevron-back" label="Retour" onPress={onBack} />
        <View style={styles.titles}>
          <Text numberOfLines={1} style={styles.title}>
            {mangaTitle ?? ' '}
          </Text>
          {chapter && (
            <Text numberOfLines={1} style={styles.subtitle}>
              {formatChapterLabel(chapter)} · {formatGroups(chapter)} · Source : MangaDex
            </Text>
          )}
        </View>
      </View>

      <View style={[styles.bar, styles.bottom, { paddingBottom: insets.bottom + 8 }]}>
        <IconButton
          name="play-skip-back"
          label="Chapitre précédent"
          disabled={!previous}
          onPress={() => previous && onOpenChapter(previous)}
        />
        <Text style={styles.page}>{pageLabel}</Text>
        <IconButton
          name={mode === 'paged' ? 'albums-outline' : 'reorder-four-outline'}
          label={mode === 'paged' ? 'Passer en défilement vertical' : 'Passer en page par page'}
          onPress={onToggleMode}
        />
        {mode === 'paged' && (
          <Pressable accessibilityRole="button" onPress={onToggleDirection} style={styles.direction}>
            <Text style={styles.directionText}>{direction === 'rtl' ? '← RTL' : 'LTR →'}</Text>
          </Pressable>
        )}
        <IconButton
          name="play-skip-forward"
          label="Chapitre suivant"
          disabled={!next}
          onPress={() => next && onOpenChapter(next)}
        />
      </View>
    </>
  );
}

function IconButton({
  name,
  label,
  onPress,
  disabled,
}: {
  name: ComponentProps<typeof Ionicons>['name'];
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={8}
      style={[styles.icon, disabled && styles.disabled]}
    >
      <Ionicons name={name} size={22} color="#fff" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: 'rgba(0,0,0,0.82)',
  },
  top: { top: 0 },
  bottom: { bottom: 0, justifyContent: 'space-between' },
  titles: { flex: 1 },
  title: { color: '#fff', fontSize: 16, fontWeight: '700' },
  subtitle: { color: '#bbb', fontSize: 12 },
  page: { color: '#fff', fontSize: 14, fontWeight: '600', minWidth: 64, textAlign: 'center' },
  icon: { padding: 8 },
  disabled: { opacity: 0.3 },
  direction: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6, backgroundColor: '#333' },
  directionText: { color: '#fff', fontSize: 12, fontWeight: '700' },
});
