import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet } from 'react-native';

import { SourceNotice } from '@/components/SourceNotice';
import { HomeCarousel } from '@/features/catalog/components/HomeCarousel';
import { catalogKeys } from '@/features/catalog/hooks';
import { ContinueReading } from '@/features/library/components/ContinueReading';
import { spacing } from '@/theme';

export default function HomeScreen() {
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);

  const refresh = async () => {
    setRefreshing(true);
    await queryClient.invalidateQueries({ queryKey: [...catalogKeys.all, 'home'] });
    setRefreshing(false);
  };

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
    >
      <ContinueReading />
      <HomeCarousel section="latest" title="Dernières mises à jour" />
      <HomeCarousel section="popular" title="Populaires" />
      <SourceNotice style={styles.source} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingVertical: spacing.lg, gap: spacing.xl },
  source: { textAlign: 'center' },
});
