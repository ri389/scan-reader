import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/Text';

import { HttpError } from '@/api/http';
import { radius, spacing, usePalette } from '@/theme';

export function LoadingView() {
  const palette = usePalette();
  return (
    <View style={styles.center}>
      <ActivityIndicator color={palette.primary} />
    </View>
  );
}

export function errorMessage(error: unknown): string {
  if (error instanceof HttpError) {
    if (error.status === 404) return 'Contenu introuvable.';
    if (error.status === 429) return 'Trop de requêtes, réessayez dans un instant.';
    return `Erreur du serveur (${error.status}).`;
  }
  return 'Impossible de joindre MangaDex. Vérifiez votre connexion.';
}

export function ErrorView({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const palette = usePalette();
  return (
    <View style={styles.center}>
      <Text style={[styles.message, { color: palette.text }]}>{errorMessage(error)}</Text>
      {onRetry && (
        <Pressable
          onPress={onRetry}
          accessibilityRole="button"
          style={[styles.button, { backgroundColor: palette.primary }]}
        >
          <Text style={{ color: palette.onPrimary, fontWeight: '600' }}>Réessayer</Text>
        </Pressable>
      )}
    </View>
  );
}

export function EmptyView({ message }: { message: string }) {
  const palette = usePalette();
  return (
    <View style={styles.center}>
      <Text style={[styles.message, { color: palette.textMuted }]}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl, gap: spacing.md },
  message: { textAlign: 'center', fontSize: 15 },
  button: { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, borderRadius: radius.md },
});
