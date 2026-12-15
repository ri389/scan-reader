import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { useCallback, useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';
import { create } from 'zustand';

import { Text } from '@/components/Text';
import { radius, spacing, usePalette } from '@/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

export interface SheetAction {
  label: string;
  icon?: IconName;
  /** Secondary line under the label. */
  description?: string;
  destructive?: boolean;
  onPress: () => void;
}

export interface SheetOptions {
  title: string;
  subtitle?: string;
  actions: SheetAction[];
  cancelLabel?: string;
}

interface SheetState {
  options: SheetOptions | null;
  show: (options: SheetOptions) => void;
  hide: () => void;
}

const useSheetStore = create<SheetState>((set) => ({
  options: null,
  show: (options) => set({ options }),
  hide: () => set({ options: null }),
}));

/** Opens the app-styled bottom sheet (replacement for native alerts). */
export const showActionSheet = (options: SheetOptions) => useSheetStore.getState().show(options);

/** Confirmation sheet for destructive actions. */
export function confirmAction(options: {
  title: string;
  message?: string;
  confirmLabel: string;
  icon?: IconName;
  onConfirm: () => void;
}) {
  showActionSheet({
    title: options.title,
    subtitle: options.message,
    actions: [
      {
        label: options.confirmLabel,
        icon: options.icon ?? 'trash-outline',
        destructive: true,
        onPress: options.onConfirm,
      },
    ],
  });
}

const DURATION = 220;

/** Renders the sheet; mount once near the root of the app. */
export function ActionSheetHost() {
  const requested = useSheetStore((s) => s.options);
  const hide = useSheetStore((s) => s.hide);
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  const progress = useSharedValue(0);
  // Keeps the content on screen while the closing animation runs.
  const [shown, setShown] = useState<SheetOptions | null>(null);

  if (requested && requested !== shown) setShown(requested);

  useEffect(() => {
    if (requested) {
      progress.value = withTiming(1, { duration: DURATION, easing: Easing.out(Easing.cubic) });
    } else {
      progress.value = withTiming(0, { duration: DURATION * 0.8 }, (finished) => {
        if (finished) scheduleOnRN(setShown, null);
      });
    }
  }, [requested, progress]);

  const close = useCallback(() => hide(), [hide]);

  const run = useCallback(
    (action: SheetAction) => {
      hide();
      // Let the sheet start closing before running heavier work.
      setTimeout(action.onPress, 0);
    },
    [hide],
  );

  const backdropStyle = useAnimatedStyle(() => ({ opacity: progress.value }));
  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: interpolate(progress.value, [0, 1], [320, 0]) }],
  }));

  if (!shown) return null;

  return (
    <Modal transparent visible statusBarTranslucent navigationBarTranslucent onRequestClose={close}>
      <Animated.View style={[styles.backdrop, backdropStyle]}>
        <Pressable style={styles.fill} onPress={close} accessibilityLabel="Fermer" />
      </Animated.View>

      <Animated.View
        style={[
          styles.sheet,
          sheetStyle,
          { backgroundColor: palette.surface, paddingBottom: insets.bottom + spacing.md },
        ]}
      >
        <View style={[styles.handle, { backgroundColor: palette.border }]} />

        <View style={styles.header}>
          <Text numberOfLines={2} style={[styles.title, { color: palette.text }]}>
            {shown.title}
          </Text>
          {shown.subtitle ? (
            <Text style={[styles.subtitle, { color: palette.textMuted }]}>{shown.subtitle}</Text>
          ) : null}
        </View>

        <View style={styles.actions}>
          {shown.actions.map((action) => {
            const color = action.destructive ? palette.danger : palette.text;
            return (
              <Pressable
                key={action.label}
                accessibilityRole="button"
                onPress={() => run(action)}
                style={({ pressed }) => [
                  styles.action,
                  { backgroundColor: pressed ? palette.surfaceAlt : 'transparent' },
                ]}
              >
                {action.icon ? (
                  <View
                    style={[
                      styles.iconTile,
                      {
                        backgroundColor: action.destructive ? `${palette.danger}1F` : `${palette.primary}1F`,
                      },
                    ]}
                  >
                    <Ionicons
                      name={action.icon}
                      size={20}
                      color={action.destructive ? palette.danger : palette.primary}
                    />
                  </View>
                ) : null}
                <View style={styles.actionText}>
                  <Text style={[styles.actionLabel, { color }]}>{action.label}</Text>
                  {action.description ? (
                    <Text style={[styles.actionDescription, { color: palette.textMuted }]}>
                      {action.description}
                    </Text>
                  ) : null}
                </View>
              </Pressable>
            );
          })}
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={close}
          style={({ pressed }) => [
            styles.cancel,
            { backgroundColor: palette.surfaceAlt, opacity: pressed ? 0.7 : 1 },
          ]}
        >
          <Text style={[styles.cancelText, { color: palette.text }]}>{shown.cancelLabel ?? 'Annuler'}</Text>
        </Pressable>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    borderTopLeftRadius: radius.lg + 8,
    borderTopRightRadius: radius.lg + 8,
    gap: spacing.md,
  },
  handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, marginBottom: spacing.xs },
  header: { gap: 2, paddingHorizontal: spacing.xs },
  title: { fontSize: 17, fontWeight: '700' },
  subtitle: { fontSize: 13, lineHeight: 19 },
  actions: { gap: 2 },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.md,
    minHeight: 52,
  },
  iconTile: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionText: { flex: 1, gap: 1 },
  actionLabel: { fontSize: 15, fontWeight: '600' },
  actionDescription: { fontSize: 12 },
  cancel: {
    minHeight: 48,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: { fontSize: 15, fontWeight: '700' },
});
