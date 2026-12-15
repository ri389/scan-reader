import { FlashList } from '@shopify/flash-list';
import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';

import { confirmAction } from '@/components/ActionSheet';
import { Chip } from '@/components/Chip';
import { EmptyView, ErrorView, LoadingView } from '@/components/StateViews';
import { LibraryRow } from '@/features/library/components/LibraryRow';
import { type LibraryRow as LibraryRowData, useLibrary, useLibraryRefresh } from '@/features/library/hooks';
import { LIBRARY_SORT_LABELS, type LibrarySort } from '@/features/library/logic';
import { unfollowManga } from '@/features/library/repository';
import { useSettings } from '@/features/settings/store';
import { spacing, usePalette } from '@/theme';

const SORTS = Object.keys(LIBRARY_SORT_LABELS) as LibrarySort[];

export default function LibraryScreen() {
  const palette = usePalette();
  const sort = useSettings((s) => s.librarySort);
  const update = useSettings((s) => s.update);
  const { rows, isLoaded, error } = useLibrary(sort);
  const { refresh, isRefreshing } = useLibraryRefresh();

  // Check stale series for new chapters whenever the tab gains focus.
  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh]),
  );

  const open = useCallback((entry: LibraryRowData) => {
    router.push({ pathname: '/manga/[id]', params: { id: entry.mangaId } });
  }, []);

  const remove = useCallback((entry: LibraryRowData) => {
    confirmAction({
      title: 'Ne plus suivre cette série ?',
      message: `« ${entry.title} » sera retiré de la bibliothèque. Ta progression de lecture est conservée.`,
      confirmLabel: 'Retirer de la bibliothèque',
      icon: 'bookmark-outline',
      onConfirm: () => unfollowManga(entry.mangaId),
    });
  }, []);

  if (error) return <ErrorView error={error} />;
  if (!isLoaded) return <LoadingView />;

  return (
    <View style={styles.flex}>
      {rows.length > 0 && (
        <View style={styles.sorts}>
          {SORTS.map((key) => (
            <Chip
              key={key}
              label={LIBRARY_SORT_LABELS[key]}
              selected={sort === key}
              onPress={() => update({ librarySort: key })}
            />
          ))}
        </View>
      )}
      <FlashList
        data={rows}
        keyExtractor={(item) => item.mangaId}
        renderItem={({ item }) => <LibraryRow entry={item} onPress={open} onLongPress={remove} />}
        ItemSeparatorComponent={Separator}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => void refresh(true)}
            colors={[palette.primary]}
            tintColor={palette.primary}
          />
        }
        ListEmptyComponent={
          <EmptyView
            icon="bookmarks-outline"
            title="Bibliothèque vide"
            message="Ouvrez une série et touchez « Suivre » pour la retrouver ici, avec votre progression et les nouveaux chapitres."
          />
        }
      />
    </View>
  );
}

function Separator() {
  return <View style={styles.separator} />;
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  sorts: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xs,
  },
  list: { padding: spacing.lg },
  separator: { height: spacing.md },
});
