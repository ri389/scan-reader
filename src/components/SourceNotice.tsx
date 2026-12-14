import { StyleSheet, type TextStyle, type StyleProp } from 'react-native';

import { Text } from '@/components/Text';

import { usePalette } from '@/theme';

/** MangaDex attribution, required wherever its content is displayed. */
export function SourceNotice({ style }: { style?: StyleProp<TextStyle> }) {
  const palette = usePalette();
  return <Text style={[styles.text, { color: palette.textMuted }, style]}>Source : MangaDex</Text>;
}

const styles = StyleSheet.create({
  text: { fontSize: 12 },
});
