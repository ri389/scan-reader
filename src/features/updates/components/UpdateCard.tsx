import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/Text';

import { radius, spacing, usePalette } from '@/theme';

import { formatUpdateDate } from '../policy';
import { type UpdateCheckOutcome, updatesSupported, useAppUpdate } from '../useAppUpdate';

const OUTCOME_LABELS: Record<UpdateCheckOutcome, string> = {
  unsupported: 'Mises à jour indisponibles dans cette version.',
  'up-to-date': 'L’application est à jour.',
  downloaded: 'Mise à jour téléchargée.',
  error: 'Impossible de vérifier pour le moment.',
};

export function UpdateCard() {
  const palette = usePalette();
  const { current, isPending, isBusy, lastOutcome, check, restart } = useAppUpdate();

  const status = isPending
    ? 'Une mise à jour est prête à être installée.'
    : lastOutcome
      ? OUTCOME_LABELS[lastOutcome]
      : null;

  return (
    <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
      <Text accessibilityRole="header" style={[styles.title, { color: palette.text }]}>
        Mises à jour
      </Text>
      <Text style={[styles.line, { color: palette.textMuted }]}>
        Installée : {formatUpdateDate(current.isEmbeddedLaunch ? undefined : current.createdAt)}
      </Text>
      {status && <Text style={[styles.line, { color: palette.text }]}>{status}</Text>}
      {updatesSupported && (
        <Pressable
          accessibilityRole="button"
          disabled={isBusy}
          onPress={isPending ? restart : () => void check()}
          style={({ pressed }) => [
            styles.button,
            { backgroundColor: palette.primary, opacity: pressed || isBusy ? 0.7 : 1 },
          ]}
        >
          {isBusy ? (
            <ActivityIndicator color={palette.onPrimary} />
          ) : (
            <Text style={[styles.buttonText, { color: palette.onPrimary }]}>
              {isPending ? 'Redémarrer pour appliquer' : 'Rechercher une mise à jour'}
            </Text>
          )}
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
  },
  title: { fontSize: 18, fontWeight: '700', marginBottom: spacing.xs },
  line: { fontSize: 14, lineHeight: 20 },
  button: {
    marginTop: spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    borderRadius: radius.md,
  },
  buttonText: { fontSize: 15, fontWeight: '700' },
});
