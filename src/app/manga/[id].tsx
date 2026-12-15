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
import {
  deleteDownloads,
  downloadChapters,
  pauseDownloads,
  resumeDownloads,
} from '@/features/downloads/actions';
import { useMangaDownloads } from '@/features/downloads/hooks';
import { type BatchKind, selectBatch } from '@/features/downloads/logic';
import { useIsFollowed, useMangaProgress } from '@/features/library/hooks';
import { chaptersBefore } from '@/features/library/logic';
import {
  followManga,
  markSeriesSeen,
  setChaptersRead,
  unfollowManga,
} from '@/features/library/repository';
import { pickResumeChapter } from '@/features/reader/resume';
import { useSettings } from '@/features/settings/store';
import { spacing } from '@/theme';

export default function MangaScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const manga = useManga(id);
  const feed = useChapterList(id);
  const progress = useMangaProgress(id);
  const isFollowed = useIsFollowed(id);
  const downloads = useMangaDownloads(id);
  const quality = useSettings((s) => s.imageQuality);
  const chapters = feed.chapters;
  const resume = useMemo(() => pickResumeChapter(chapters, progress), [chapters, progress]);

  const mangaData = manga.data;
  const cover = mangaData?.coverFileName ? coverUrl(mangaData.id, mangaData.coverFileName) : null;

  // Opening a followed series refreshes its entry and clears the "new chapters" badge.
  useEffect(() => {
    if (isFollowed && mangaData && feed.isSuccess) markSeriesSeen(mangaData, cover, chapters);
  }, [isFollowed, mangaData, cover, chapters, feed.isSuccess]);

  const series = useMemo(
    () => (mangaData ? { mangaId: mangaData.id, title: mangaData.title, coverUrl: cover } : null),
    [mangaData, cover],
  );

  const confirmDelete = useCallback((chapter: Chapter) => {
    confirmAction({
      title: 'Supprimer le téléchargement ?',
      message: `${formatChapterLabel(chapter)} ne sera plus disponible hors ligne.`,
      confirmLabel: 'Supprimer',
      onConfirm: () => deleteDownloads([chapter.id]),
    });
  }, []);

  const onDownloadPress = useCallback(
    (chapter: Chapter) => {
      const download = downloads[chapter.id];
      if (!download) {
        if (series) downloadChapters(series, [chapter], quality);
      } else if (download.status === 'done') confirmDelete(chapter);
      else if (download.status === 'paused' || download.status === 'error') resumeDownloads([chapter.id]);
      else pauseDownloads([chapter.id]);
    },
    [downloads, series, quality, confirmDelete],
  );

  const openDownloadMenu = useCallback(() => {
    if (!series) return;
    const known = new Set(Object.keys(downloads));
    const plural = (count: number) => `${count} chapitre${count > 1 ? 's' : ''}`;
    const options = [
      { kind: 'next', label: 'Les 5 prochains', icon: 'play-forward-outline' },
      { kind: 'unread', label: 'Tous les non lus', icon: 'eye-off-outline' },
      { kind: 'all', label: 'Tous les chapitres', icon: 'albums-outline' },
    ] as const satisfies readonly { kind: BatchKind; label: string; icon: string }[];
    const actions = options
      .map((option) => ({ option, selected: selectBatch(option.kind, chapters, progress, known) }))
      .filter(({ selected }) => selected.length > 0)
      .map(({ option, selected }) => ({
        label: option.label,
        description: plural(selected.length),
        icon: option.icon,
        onPress: () => downloadChapters(series, selected, quality),
      }));
    showActionSheet({
      title: 'Télécharger pour lire hors ligne',
      subtitle:
        actions.length > 0
          ? 'Les chapitres sont téléchargés un par un, en arrière-plan.'
          : 'Tous les chapitres disponibles sont déjà téléchargés ou en attente.',
      actions,
    });
  }, [series, downloads, chapters, progress, quality]);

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
          downloads[chapter.id]?.status === 'done'
            ? {
                label: 'Supprimer le téléchargement',
                icon: 'trash-outline' as const,
                destructive: true,
                onPress: () => deleteDownloads([chapter.id]),
              }
            : {
                label: downloads[chapter.id] ? 'Mettre en pause / reprendre' : 'Télécharger',
                icon: 'arrow-down-circle-outline' as const,
                onPress: () => onDownloadPress(chapter),
              },
        ],
      });
    },
    [chapters, progress, downloads, onDownloadPress],
  );

  const extraData = useMemo(() => ({ progress, downloads }), [progress, downloads]);

  if (manga.isPending) return <LoadingView />;
  if (manga.isError) return <ErrorView error={manga.error} onRetry={manga.refetch} />;

  return (
    <View style={styles.flex}>
      <Stack.Screen options={{ title: manga.data.title }} />
      <FlashList
        data={chapters}
        extraData={extraData}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ChapterRow
            chapter={item}
            progress={progress[item.id]}
            download={downloads[item.id]}
            onPress={openChapter}
            onLongPress={chapterActions}
            onDownloadPress={onDownloadPress}
          />
        )}
        ListHeaderComponent={
          <MangaHeader
            manga={manga.data}
            chapterCount={feed.isSuccess ? chapters.length : null}
            resumeChapter={resume?.chapter}
            resumeLabel={resume?.label}
            onResume={openChapter}
            isFollowed={isFollowed}
            onToggleFollow={toggleFollow}
            onDownloadMenu={chapters.length > 0 ? openDownloadMenu : undefined}
          />
        }
        ListEmptyComponent={
          feed.isPending ? (
            <LoadingView />
          ) : feed.isError ? (
            <ErrorView error={feed.error} onRetry={feed.refetch} />
          ) : (
            <EmptyView
              icon="book-outline"
              title="Pas de chapitre en français ni en anglais"
              message="MangaDex ne propose pas encore de traduction lisible pour cette série dans ces langues. Les séries publiées officiellement n'y ont souvent aucun chapitre."
            />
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
