import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';

import type { Chapter } from '@/api/mangadex';
import { ErrorView, LoadingView } from '@/components/StateViews';
import { useManga } from '@/features/catalog/hooks';
import { useSettings, type ReadingDirection, type ReadingMode } from '@/features/settings/store';

import { useReaderSession } from '../useReaderSession';
import { ChapterEndCard } from './ChapterEndCard';
import { PagedReader } from './PagedReader';
import { ReaderOverlay } from './ReaderOverlay';
import { VerticalReader } from './VerticalReader';

export function Reader({ chapterId }: { chapterId: string }) {
  const defaults = useSettings();
  const [mode, setMode] = useState<ReadingMode>(defaults.readingMode);
  const [direction, setDirection] = useState<ReadingDirection>(defaults.readingDirection);
  const [menuVisible, setMenuVisible] = useState(true);
  const [size, setSize] = useState({ width: 0, height: 0 });

  const session = useReaderSession(chapterId, defaults.imageQuality);
  const manga = useManga(session.chapter?.mangaId ?? '', { enabled: Boolean(session.chapter?.mangaId) });

  const toggleMenu = useCallback(() => setMenuVisible((v) => !v), []);
  const openChapter = useCallback((chapter: Chapter) => {
    router.replace({ pathname: '/reader/[chapterId]', params: { chapterId: chapter.id } });
  }, []);
  const mangaId = session.chapter?.mangaId;
  const back = useCallback(() => {
    if (router.canGoBack()) router.back();
    else if (mangaId) router.replace({ pathname: '/manga/[id]', params: { id: mangaId } });
  }, [mangaId]);

  const onLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setSize((current) => (current.width === width && current.height === height ? current : { width, height }));
  };

  let content: React.ReactNode = null;
  if (session.isPending) content = <LoadingView />;
  else if (session.error) content = <ErrorView error={session.error} onRetry={session.retry} />;
  else if (size.width > 0 && session.urls) {
    const endCard = (
      <ChapterEndCard current={session.chapter} next={session.next} onNext={openChapter} onBack={back} />
    );
    const common = {
      urls: session.urls,
      width: size.width,
      height: size.height,
      // Only read on mount: lists are remounted when the mode or direction changes.
      initialPage: session.page,
      onPageChange: session.onPageChange,
      onToggleMenu: toggleMenu,
      onRetry: session.retry,
      endCard,
    };
    content =
      mode === 'paged' ? (
        // Remount on direction change so the list starts at the current page.
        <PagedReader key={direction} direction={direction} {...common} />
      ) : (
        <VerticalReader {...common} />
      );
  }

  return (
    <View style={styles.container} onLayout={onLayout}>
      <StatusBar hidden={!menuVisible} style="light" />
      {content}
      {menuVisible && (
        <ReaderOverlay
          mangaTitle={manga.data?.title ?? session.mangaTitle}
          chapter={session.chapter}
          page={session.page}
          pageCount={session.urls?.length ?? 0}
          mode={mode}
          direction={direction}
          previous={session.previous}
          next={session.next}
          onBack={back}
          onToggleMode={() => setMode((m) => (m === 'paged' ? 'vertical' : 'paged'))}
          onToggleDirection={() => setDirection((d) => (d === 'rtl' ? 'ltr' : 'rtl'))}
          onOpenChapter={openChapter}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
});
