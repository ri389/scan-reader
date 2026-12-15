import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps, ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/Text';

import { HttpError } from '@/api/http';
import { radius, spacing, usePalette } from '@/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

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

/** Centered message: icon tile, title, explanation and an optional action. */
export function MessageView({
  icon,
  title,
  message,
  children,
  compact = false,
}: {
  icon?: IconName;
  title?: string;
  message?: string;
  children?: ReactNode;
  /** Smaller variant without icon, for sections such as home carousels. */
  compact?: boolean;
}) {
  const palette = usePalette();
  return (
    <View style={[styles.center, compact && styles.compact]}>
      {icon && !compact ? (
        <View style={[styles.iconTile, { backgroundColor: palette.surfaceAlt }]}>
          <Ionicons name={icon} size={34} color={palette.primary} />
        </View>
      ) : null}
      {title ? <Text style={[styles.title, { color: palette.text }]}>{title}</Text> : null}
      {message ? <Text style={[styles.message, { color: palette.textMuted }]}>{message}</Text> : null}
      {children}
    </View>
  );
}

export function ErrorView({
  error,
  onRetry,
  compact,
}: {
  error: unknown;
  onRetry?: () => void;
  compact?: boolean;
}) {
  const palette = usePalette();
  const offline = !(error instanceof HttpError);
  return (
    <MessageView
      compact={compact}
      icon={offline ? 'cloud-offline-outline' : 'alert-circle-outline'}
      title={offline ? 'Pas de connexion' : 'Un problème est survenu'}
      message={
        offline
          ? 'Impossible de joindre MangaDex. Les chapitres téléchargés restent lisibles dans l’onglet Hors ligne.'
          : errorMessage(error)
      }
    >
      {onRetry ? (
        <Pressable
          onPress={onRetry}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.button,
            { backgroundColor: palette.primary, opacity: pressed ? 0.8 : 1 },
          ]}
        >
          <Ionicons name="refresh" size={16} color={palette.onPrimary} />
          <Text style={[styles.buttonText, { color: palette.onPrimary }]}>Réessayer</Text>
        </Pressable>
      ) : null}
    </MessageView>
  );
}

export function EmptyView({ message, title, icon }: { message: string; title?: string; icon?: IconName }) {
  return <MessageView icon={icon} title={title} message={message} />;
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl, gap: spacing.md },
  compact: { paddingVertical: spacing.lg, gap: spacing.sm },
  iconTile: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 18, fontWeight: '700', textAlign: 'center' },
  message: { textAlign: 'center', fontSize: 14, lineHeight: 21 },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.xs,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
  },
  buttonText: { fontWeight: '600' },
});
