import { FlashList, type ViewToken } from '@shopify/flash-list';
import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { PageImage } from './PageImage';
import { ZoomableView } from './ZoomableView';

type Item = { kind: 'page'; page: number; uri: string } | { kind: 'end' };

/** Typical webtoon strip ratio, used until the real size is known. */
const DEFAULT_RATIO = 0.7;

interface Props {
  urls: readonly string[];
  width: number;
  height: number;
  initialPage: number;
  onPageChange: (page: number) => void;
  onToggleMenu: () => void;
  onRetry: () => void;
  endCard: ReactNode;
}

export function VerticalReader({
  urls,
  width,
  height,
  initialPage,
  onPageChange,
  onToggleMenu,
  onRetry,
  endCard,
}: Props) {
  // width / height of each loaded image, keyed by URL.
  const [ratios, setRatios] = useState<Record<string, number>>({});
  const pageRef = useRef(initialPage);

  const data = useMemo<Item[]>(
    () => [...urls.map((uri, page) => ({ kind: 'page' as const, page, uri })), { kind: 'end' }],
    [urls],
  );

  const onViewableItemsChanged = useCallback(
    ({ viewableItems }: { viewableItems: ViewToken<Item>[] }) => {
      const indexes = viewableItems.map((token) => token.index).filter((i): i is number => i !== null);
      if (!indexes.length) return;
      const page = Math.min(...indexes);
      if (page !== pageRef.current) {
        pageRef.current = page;
        onPageChange(page);
      }
    },
    [onPageChange],
  );

  const renderItem = ({ item }: { item: Item }) => {
    if (item.kind === 'end') return <View style={{ width, height: height * 0.8 }}>{endCard}</View>;
    const ratio = ratios[item.uri] ?? DEFAULT_RATIO;
    return (
      <PageImage
        uri={item.uri}
        page={item.page}
        contentFit="fill"
        style={{ width, height: width / ratio }}
        onRetry={onRetry}
        onLoad={({ source }) => {
          if (!source.width || !source.height) return;
          const next = source.width / source.height;
          setRatios((current) =>
            Math.abs((current[item.uri] ?? 0) - next) < 0.001 ? current : { ...current, [item.uri]: next },
          );
        }}
      />
    );
  };

  return (
    <ZoomableView panAxis="x" onTap={onToggleMenu}>
      <FlashList
        data={data}
        extraData={ratios}
        keyExtractor={(item) => (item.kind === 'end' ? 'end' : item.uri)}
        renderItem={renderItem}
        initialScrollIndex={initialPage > 0 ? initialPage : undefined}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={{ itemVisiblePercentThreshold: 10 }}
        drawDistance={height * 2}
        showsVerticalScrollIndicator={false}
        style={styles.list}
      />
    </ZoomableView>
  );
}

const styles = StyleSheet.create({
  list: { flex: 1, backgroundColor: '#000' },
});
