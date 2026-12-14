import { Pressable, StyleSheet } from 'react-native';

import { Text } from '@/components/Text';

import { radius, spacing, usePalette } from '@/theme';

interface Props {
  label: string;
  selected?: boolean;
  onPress?: () => void;
}

export function Chip({ label, selected = false, onPress }: Props) {
  const palette = usePalette();
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : 'text'}
      accessibilityState={{ selected }}
      hitSlop={4}
      style={[
        styles.chip,
        {
          backgroundColor: selected ? palette.primary : palette.surfaceAlt,
          borderColor: selected ? palette.primary : palette.border,
        },
      ]}
    >
      <Text style={[styles.label, { color: selected ? palette.onPrimary : palette.text }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },
  label: { fontSize: 13, fontWeight: '500' },
});
