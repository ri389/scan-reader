import { FlashList } from '@shopify/flash-list';
import { useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { Text, TextInput } from '@/components/Text';

import { MangaCard } from '@/components/MangaCard';
import { GridSkeleton } from '@/components/Skeleton';
import { EmptyView, ErrorView } from '@/components/StateViews';
import { SearchFilters, type SearchFilterValues } from '@/features/catalog/components/SearchFilters';
import { useMangaSearch } from '@/features/catalog/hooks';
import { DEFAULT_FILTERS, toSearchParams } from '@/features/catalog/search';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { radius, spacing, usePalette } from '@/theme';

const COLUMNS = 3;

export default function SearchScreen() {
  const palette = usePalette();
  const [title, setTitle] = useState('');
  const [filters, setFilters] = useState<SearchFilterValues>(DEFAULT_FILTERS);
  const debouncedTitle = useDebouncedValue(title);
  const params = useMemo(() => toSearchParams(debouncedTitle, filters), [debouncedTitle, filters]);
  const search = useMangaSearch(params);

  let content: React.ReactNode;
  if (search.isPending) content = <GridSkeleton columns={COLUMNS} />;
  else if (search.isError) content = <ErrorView error={search.error} onRetry={search.refetch} />;
  else
    content = (
      <FlashList
        data={search.items}
        numColumns={COLUMNS}
        keyExtractor={(item) => item.id}
        keyboardDismissMode="on-drag"
        ListEmptyComponent={<EmptyView icon="search-outline" title="Aucun résultat" message="Essayez un autre titre, ou retirez des filtres." />}
        renderItem={({ item }) => (
          <View style={styles.cell}>
            <MangaCard manga={item} />
          </View>
        )}
        onEndReached={() => {
          if (search.hasNextPage && !search.isFetchingNextPage) void search.fetchNextPage();
        }}
        onEndReachedThreshold={0.5}
        ListFooterComponent={
          search.isFetchingNextPage ? (
            <ActivityIndicator style={styles.footer} color={palette.primary} />
          ) : null
        }
        contentContainerStyle={styles.list}
      />
    );

  return (
    <View style={styles.flex}>
      <View style={[styles.header, { borderBottomColor: palette.border }]}>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Titre d'un manga ou d'un webtoon"
          placeholderTextColor={palette.textMuted}
          autoCorrect={false}
          returnKeyType="search"
          clearButtonMode="while-editing"
          accessibilityLabel="Rechercher un titre"
          style={[
            styles.input,
            { color: palette.text, backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        />
        <SearchFilters value={filters} onChange={setFilters} />
        <Text style={[styles.count, { color: palette.textMuted }]}>
          {search.isSuccess ? `${search.total} résultat${search.total > 1 ? 's' : ''} · ` : ''}
          Source : MangaDex
          {search.isFetching && !search.isFetchingNextPage ? ' · mise à jour…' : ''}
        </Text>
      </View>
      <View style={styles.flex}>{content}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: {
    gap: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  input: {
    marginHorizontal: spacing.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: 16,
  },
  count: { fontSize: 12, paddingHorizontal: spacing.lg },
  list: { paddingHorizontal: spacing.md - spacing.xs, paddingVertical: spacing.md },
  cell: { flex: 1, padding: spacing.xs, paddingBottom: spacing.md },
  footer: { marginVertical: spacing.lg },
});
