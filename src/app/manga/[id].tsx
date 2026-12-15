import { FlashList } from '@shopify/flash-list';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { type Chapter, coverUrl } from '@/api/mangadex';
import { confirmAction, showActionSheet } from '@/components/ActionSheet';
import { EmptyView, ErrorView, LoadingView } from '@/components/StateViews';
import { ChapterRow } from '@/features/catalog/components/ChapterRow';
import { MangaHeader } from '@/features/catalog/components/MangaHeader';
import { formatChapterLabel, formatGroups } from '@/features/catalog/chapters';
import { useChapterList, useManga } from '@/features/catalog/hooks';
import { useIsFollowed, useMangaProgress } from '@/features/library/hooks';
import { chaptersBefore } from '@/features/library/logic';
import {
  followManga,
  markSeriesSeen,
  setChaptersRead,
  unfollowManga,
} from '@/features/library/repository';
import { pickResumeChapter } from '@/features/reader/resume';
import { spacing } from '@/theme';

export default function MangaScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const manga = useManga(id);
  const feed = useChapterList(id);
  const progress = useMangaProgress(id);
  const isFollowed = useIsFollowed(id);
  const chapters = feed.chapters;
  const resume = useMemo(() => pickResumeChapter(chapters, progress), [chapters, progress]);

  const mangaData = manga.data;
  const cover = mangaData?.coverFileName ? coverUrl(mangaData.id, mangaData.coverFileName) : null;

  // Opening a followed series refreshes its entry and clears the "new chapters" badge.
  useEffect(() => {
    if (isFollowed && mangaData && feed.isSuccess) markSeriesSeen(mangaData, cover, chapters);
  }, [isFollowed, mangaData, cover, chapters, feed.isSuccess]);

  const openChapter = useCallback((chapter: Chapter) => {
    router.push({ pathname: '/reader/[chapterId]', params: { chapterId: chapter.id } });
  }, []);

  const toggleFollow = useCallback(() => {
    if (!mangaData) return;
    if (!isFollowed) {
      followManga(mangaData, cover, chapters);
      return;
    }
    confirmAction({
      title: 'Ne plus suivre cette série ?',
      message: `« ${mangaData.title} » sera retiré de la bibliothèque. Ta progression de lecture est conservée.`,
      confirmLabel: 'Retirer de la bibliothèque',
      icon: 'bookmark-outline',
      onConfirm: () => unfollowManga(mangaData.id),
    });
  }, [mangaData, isFollowed, cover, chapters]);

  const chapterActions = useCallback(
    (chapter: Chapter) => {
      const read = progress[chapter.id]?.completed ?? false;
      const previous = chaptersBefore(chapters, chapter);
      showActionSheet({
        title: formatChapterLabel(chapter),
        subtitle: `${formatGroups(chapter)} · Source : MangaDex`,
        actions: [
          {
            label: read ? 'Marquer comme non lu' : 'Marquer comme lu',
            icon: read ? 'eye-off-outline' : 'checkmark-circle-outline',
            onPress: () => setChaptersRead([chapter], !read),
          },
          ...(previous.length > 0
            ? [
                {
                  label: 'Marquer les précédents comme lus',
                  description: `${previous.length} chapitre${previous.length > 1 ? 's' : ''} avant celui-ci`,
                  icon: 'checkmark-done-outline' as const,
                  onPress: () => setChaptersRead(previous, true),
                },
              ]
            : []),
        ],
      });
    },
    [chapters, progress],
  );

  if (manga.isPending) return <LoadingView />;
  if (manga.isError) return <ErrorView error={manga.error} onRetry={manga.refetch} />;

  return (
    <View style={styles.flex}>
      <Stack.Screen options={{ title: manga.data.title }} />
      <FlashList
        data={chapters}
        extraData={progress}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ChapterRow
            chapter={item}
            progress={progress[item.id]}
            onPress={openChapter}
            onLongPress={chapterActions}
          />
        )}
        ListHeaderComponent={
          <MangaHeader
            manga={manga.data}
            chapterCount={chapters.length}
            resumeChapter={resume?.chapter}
            resumeLabel={resume?.label}
            onResume={openChapter}
            isFollowed={isFollowed}
            onToggleFollow={toggleFollow}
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
