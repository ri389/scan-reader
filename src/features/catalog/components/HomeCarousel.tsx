import { FlashList } from '@shopify/flash-list';
import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/Text';

import { MangaCard } from '@/components/MangaCard';
import { CarouselSkeleton } from '@/components/Skeleton';
import { ErrorView } from '@/components/StateViews';
import { spacing, usePalette } from '@/theme';

import { useHomeSection, type HomeSection } from '../hooks';

const CARD_WIDTH = 120;

export function HomeCarousel({ section, title }: { section: HomeSection; title: string }) {
  const palette = usePalette();
  const { data, isPending, isError, error, refetch } = useHomeSection(section);

  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={[styles.title, { color: palette.text }]}>
        {title}
      </Text>
      <View style={styles.body}>
        {isPending ? (
          <CarouselSkeleton width={CARD_WIDTH} />
        ) : isError ? (
          <ErrorView compact error={error} onRetry={refetch} />
        ) : (
          <FlashList
            horizontal
            data={data}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => <MangaCard manga={item} width={CARD_WIDTH} />}
            ItemSeparatorComponent={Separator}
            contentContainerStyle={styles.list}
            showsHorizontalScrollIndicator={false}
          />
        )}
      </View>
    </View>
  );
}

const Separator = () => <View style={{ width: spacing.md }} />;

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
  title: { fontSize: 20, fontWeight: '700', paddingHorizontal: spacing.lg },
  body: { minHeight: CARD_WIDTH * 1.5 + 44 },
  list: { paddingHorizontal: spacing.lg },
});
