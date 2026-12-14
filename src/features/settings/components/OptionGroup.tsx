import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/Text';

import { Chip } from '@/components/Chip';
import { spacing, usePalette } from '@/theme';

export interface Option<T extends string> {
  value: T;
  label: string;
}

interface Props<T extends string> {
  title: string;
  description?: string;
  options: readonly Option<T>[];
  value: T;
  onChange: (value: T) => void;
}

export function OptionGroup<T extends string>({ title, description, options, value, onChange }: Props<T>) {
  const palette = usePalette();
  return (
    <View style={[styles.group, { borderBottomColor: palette.border }]} accessibilityRole="radiogroup">
      <Text style={[styles.title, { color: palette.text }]}>{title}</Text>
      {description ? <Text style={[styles.description, { color: palette.textMuted }]}>{description}</Text> : null}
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
  group: { gap: spacing.sm, paddingVertical: spacing.lg, borderBottomWidth: StyleSheet.hairlineWidth },
  title: { fontSize: 16, fontWeight: '600' },
  description: { fontSize: 13 },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
