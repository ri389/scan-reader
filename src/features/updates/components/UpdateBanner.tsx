import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/Text';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { radius, spacing, usePalette } from '@/theme';

import { useAppUpdate, useForegroundUpdateCheck } from '../useAppUpdate';

/** Floating prompt shown once a downloaded update is ready to be applied. */
export function UpdateBanner() {
  useForegroundUpdateCheck();
  const { isPending, restart } = useAppUpdate();
  const palette = usePalette();
  const insets = useSafeAreaInsets();

  if (!isPending) return null;

  return (
    <View
      pointerEvents="box-none"
      style={[styles.wrapper, { top: insets.top + spacing.sm }]}
    >
      <View style={[styles.banner, { backgroundColor: palette.surface, borderColor: palette.border }]}>
        <Text style={[styles.text, { color: palette.text }]}>Mise à jour prête</Text>
        <Pressable
          accessibilityRole="button"
          onPress={restart}
          style={({ pressed }) => [
            styles.button,
            { backgroundColor: palette.primary, opacity: pressed ? 0.8 : 1 },
          ]}
        >
          <Text style={[styles.buttonText, { color: palette.onPrimary }]}>Redémarrer</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { position: 'absolute', left: spacing.md, right: spacing.md, alignItems: 'center' },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
    paddingLeft: spacing.lg,
    paddingRight: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  text: { fontSize: 14, fontWeight: '600' },
  button: { paddingVertical: spacing.xs + 2, paddingHorizontal: spacing.md, borderRadius: radius.md },
  buttonText: { fontSize: 13, fontWeight: '700' },
});
