import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/Text';

import { Chip } from '@/components/Chip';
import { radius, spacing, usePalette } from '@/theme';

export interface Option<T extends string> {
  value: T;
  label: string;
}

interface Props<T extends string> {
  title: string;
  description?: string;
  icon?: ComponentProps<typeof Ionicons>['name'];
  options: readonly Option<T>[];
  value: T;
  onChange: (value: T) => void;
}

/** A setting with a few exclusive choices shown as chips, inside a SettingsSection. */
export function OptionGroup<T extends string>({ title, description, icon, options, value, onChange }: Props<T>) {
  const palette = usePalette();
  return (
    <View style={styles.group} accessibilityRole="radiogroup" accessibilityLabel={title}>
      <View style={styles.header}>
        {icon ? (
          <View style={[styles.iconTile, { backgroundColor: `${palette.primary}1F` }]}>
            <Ionicons name={icon} size={18} color={palette.primary} />
          </View>
        ) : null}
        <View style={styles.labels}>
          <Text style={[styles.title, { color: palette.text }]}>{title}</Text>
          {description ? (
            <Text style={[styles.description, { color: palette.textMuted }]}>{description}</Text>
          ) : null}
        </View>
      </View>
      <View style={styles.options}>
        {options.map((option) => (
          <Chip
            key={option.value}
            label={option.label}
            selected={option.value === value}
            onPress={() => onChange(option.value)}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: spacing.md, paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  iconTile: { width: 34, height: 34, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  labels: { flex: 1, gap: 1 },
  title: { fontSize: 15, fontWeight: '600' },
  description: { fontSize: 12, lineHeight: 17 },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
