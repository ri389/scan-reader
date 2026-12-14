import { FlashList } from '@shopify/flash-list';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useCallback, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import type { Chapter } from '@/api/mangadex';
import { EmptyView, ErrorView, LoadingView } from '@/components/StateViews';
import { ChapterRow } from '@/features/catalog/components/ChapterRow';
import { MangaHeader } from '@/features/catalog/components/MangaHeader';
import { useChapterList, useManga } from '@/features/catalog/hooks';
import { useReadingPositions } from '@/features/reader/positionStore';
import { pickResumeChapter } from '@/features/reader/resume';
import { spacing } from '@/theme';

export default function MangaScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const manga = useManga(id);
  const feed = useChapterList(id);
  const positions = useReadingPositions((s) => s.positions);
  const resume = useMemo(() => pickResumeChapter(feed.chapters, positions), [feed.chapters, positions]);

  const openChapter = useCallback((chapter: Chapter) => {
    router.push({ pathname: '/reader/[chapterId]', params: { chapterId: chapter.id } });
  }, []);

  if (manga.isPending) return <LoadingView />;
  if (manga.isError) return <ErrorView error={manga.error} onRetry={manga.refetch} />;

  return (
    <View style={styles.flex}>
      <Stack.Screen options={{ title: manga.data.title }} />
      <FlashList
        data={feed.chapters}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <ChapterRow chapter={item} onPress={openChapter} />}
        ListHeaderComponent={
          <MangaHeader
            manga={manga.data}
            chapterCount={feed.chapters.length}
            resumeChapter={resume?.chapter}
            resumeLabel={resume?.label}
            onResume={openChapter}
          />
        }
        ListEmptyComponent={
          feed.isPending ? (
            <LoadingView />
          ) : feed.isError ? (
            <ErrorView error={feed.error} onRetry={feed.refetch} />
          ) : (
            <EmptyView message="Aucun chapitre disponible en français ou en anglais." />
          )
        }
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  list: { paddingBottom: spacing.xl },
});
