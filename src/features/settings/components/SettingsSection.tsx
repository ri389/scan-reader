import Ionicons from '@expo/vector-icons/Ionicons';
import { Children, Fragment, type ComponentProps, type ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/Text';
import { radius, spacing, usePalette } from '@/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

/** Titled card grouping settings, with hairline dividers between children. */
export function SettingsSection({ title, children }: { title: string; children: ReactNode }) {
  const palette = usePalette();
  const items = Children.toArray(children).filter(Boolean);
  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={[styles.heading, { color: palette.textMuted }]}>
        {title}
      </Text>
      <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
        {items.map((child, index) => (
          <Fragment key={index}>
            {index > 0 && <View style={[styles.divider, { backgroundColor: palette.border }]} />}
            {child}
          </Fragment>
        ))}
      </View>
    </View>
  );
}

interface RowProps {
  icon: IconName;
  title: string;
  subtitle?: string;
  value?: string;
  onPress?: () => void;
  busy?: boolean;
  destructive?: boolean;
  chevron?: boolean;
}

/** One line of a settings card: icon tile, labels and an optional value/chevron. */
export function SettingsRow({ icon, title, subtitle, value, onPress, busy, destructive, chevron }: RowProps) {
  const palette = usePalette();
  const tint = destructive ? palette.danger : palette.primary;
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      disabled={!onPress || busy}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: palette.surfaceAlt }]}
    >
      <View style={[styles.iconTile, { backgroundColor: `${tint}1F` }]}>
        <Ionicons name={icon} size={18} color={tint} />
      </View>
      <View style={styles.labels}>
        <Text style={[styles.title, { color: destructive ? palette.danger : palette.text }]}>{title}</Text>
        {subtitle ? <Text style={[styles.subtitle, { color: palette.textMuted }]}>{subtitle}</Text> : null}
      </View>
      {busy ? (
        <ActivityIndicator color={palette.primary} />
      ) : value ? (
        <Text style={[styles.value, { color: palette.textMuted }]}>{value}</Text>
      ) : null}
      {chevron ? <Ionicons name="chevron-forward" size={18} color={palette.textMuted} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
  heading: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    paddingHorizontal: spacing.xs,
  },
  card: { borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  divider: { height: StyleSheet.hairlineWidth, marginLeft: spacing.lg },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    minHeight: 56,
  },
  iconTile: { width: 34, height: 34, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  labels: { flex: 1, gap: 1 },
  title: { fontSize: 15, fontWeight: '600' },
  subtitle: { fontSize: 12, lineHeight: 17 },
  value: { fontSize: 13, fontWeight: '500' },
});
