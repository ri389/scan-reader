import { Image, type ImageLoadEventData } from 'expo-image';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { Text } from '@/components/Text';

interface Props {
  uri: string;
  page: number;
  contentFit?: 'contain' | 'cover' | 'fill';
  style?: StyleProp<ViewStyle>;
  onLoad?: (event: ImageLoadEventData) => void;
  /** Called when the user asks to retry a failed page (fresh URLs may be needed). */
  onRetry?: () => void;
}

export function PageImage({ uri, page, contentFit = 'contain', style, onLoad, onRetry }: Props) {
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>('loading');
  const [attempt, setAttempt] = useState(0);

  return (
    <View style={[styles.container, style]}>
      <Image
        key={`${uri}#${attempt}`}
        source={{ uri }}
        recyclingKey={uri}
        contentFit={contentFit}
        cachePolicy="memory-disk"
        transition={0}
        style={StyleSheet.absoluteFill}
        accessibilityLabel={`Page ${page + 1}`}
        onLoadStart={() => setStatus('loading')}
        onLoad={(event) => {
          setStatus('loaded');
          onLoad?.(event);
        }}
        onError={() => setStatus('error')}
      />
      {status === 'loading' && (
        <View style={styles.overlay} pointerEvents="none">
          <ActivityIndicator color="#fff" />
          <Text style={styles.pageNumber}>{page + 1}</Text>
        </View>
      )}
      {status === 'error' && (
        <View style={styles.overlay}>
          <Text style={styles.error}>Impossible de charger la page {page + 1}.</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setAttempt((a) => a + 1);
              onRetry?.();
            }}
            style={styles.retry}
          >
            <Text style={styles.retryText}>Réessayer</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: '#000' },
  overlay: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, alignItems: 'center', justifyContent: 'center', gap: 8 },
  pageNumber: { color: '#888', fontSize: 13 },
  error: { color: '#ddd', fontSize: 14 },
  retry: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8, backgroundColor: '#333' },
  retryText: { color: '#fff', fontWeight: '600' },
});
