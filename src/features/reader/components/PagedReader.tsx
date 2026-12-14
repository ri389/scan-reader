import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react';
import { FlatList, StyleSheet, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';

import type { ReadingDirection } from '@/features/settings/store';

import { clamp, itemCount, listIndexToPage, pageToListIndex, tapZone } from '../pagination';
import { PageImage } from './PageImage';
import { ZoomableView } from './ZoomableView';

type Item = { kind: 'page'; page: number; uri: string } | { kind: 'end' };

interface Props {
  urls: readonly string[];
  direction: ReadingDirection;
  width: number;
  height: number;
  initialPage: number;
  /** Page index; `urls.length` means the end-of-chapter card. */
  onPageChange: (page: number) => void;
  onToggleMenu: () => void;
  onRetry: () => void;
  endCard: ReactNode;
}

export function PagedReader({
  urls,
  direction,
  width,
  height,
  initialPage,
  onPageChange,
  onToggleMenu,
  onRetry,
  endCard,
}: Props) {
  const listRef = useRef<FlatList<Item>>(null);
  const [zoomed, setZoomed] = useState(false);
  const pageRef = useRef(initialPage);
  const pageCount = urls.length;

  const data = useMemo(() => {
    const items: Item[] = urls.map((uri, page) => ({ kind: 'page', page, uri }));
    items.push({ kind: 'end' });
    return direction === 'rtl' ? items.reverse() : items;
  }, [urls, direction]);

  const setPage = useCallback(
    (page: number) => {
      if (page === pageRef.current) return;
      pageRef.current = page;
      onPageChange(page);
    },
    [onPageChange],
  );

  const goTo = useCallback(
    (page: number) => {
      const target = clamp(page, 0, itemCount(pageCount) - 1);
      listRef.current?.scrollToIndex({ index: pageToListIndex(target, pageCount, direction), animated: true });
      setPage(target);
    },
    [direction, pageCount, setPage],
  );

  const onTap = useCallback(
    (x: number) => {
      const zone = tapZone(x, width, direction);
      if (zone === 'menu') onToggleMenu();
      else goTo(pageRef.current + (zone === 'next' ? 1 : -1));
    },
    [direction, goTo, onToggleMenu, width],
  );

  const onMomentumScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.round(event.nativeEvent.contentOffset.x / width);
    setPage(listIndexToPage(index, pageCount, direction));
  };

  const renderItem = ({ item }: { item: Item }) => (
    <View style={{ width, height }}>
      {item.kind === 'end' ? (
        endCard
      ) : (
        <ZoomableView onZoomChange={setZoomed} onTap={onTap}>
          <PageImage uri={item.uri} page={item.page} style={styles.fill} onRetry={onRetry} />
        </ZoomableView>
      )}
    </View>
  );

  return (
    <FlatList
      ref={listRef}
      data={data}
      horizontal
      pagingEnabled
      scrollEnabled={!zoomed}
      showsHorizontalScrollIndicator={false}
      keyExtractor={(item) => (item.kind === 'end' ? 'end' : item.uri)}
      renderItem={renderItem}
      getItemLayout={(_, index) => ({ length: width, offset: width * index, index })}
      initialScrollIndex={pageToListIndex(initialPage, pageCount, direction)}
      onMomentumScrollEnd={onMomentumScrollEnd}
      initialNumToRender={3}
      windowSize={5}
      maxToRenderPerBatch={3}
      style={styles.list}
    />
  );
}

const styles = StyleSheet.create({
  list: { flex: 1, backgroundColor: '#000' },
  fill: { flex: 1 },
});
