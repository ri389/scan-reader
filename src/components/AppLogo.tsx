import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/Text';
import { usePalette } from '@/theme';

interface AppLogoProps {
  size?: number;
}

/** App mark: an open book on a rounded tile in the brand color. */
export function AppLogo({ size = 30 }: AppLogoProps) {
  const palette = usePalette();
  return (
    <View
      accessible={false}
      style={[
        styles.tile,
        { width: size, height: size, borderRadius: size * 0.28, backgroundColor: palette.primary },
      ]}
    >
      <Ionicons name="book" size={size * 0.58} color={palette.onPrimary} />
    </View>
  );
}

/** Header title used on the main tabs: logo followed by the app name. */
export function AppHeaderTitle() {
  const palette = usePalette();
  return (
    <View accessibilityRole="header" accessibilityLabel="Scan Reader" style={styles.row}>
      <AppLogo />
      <Text style={[styles.name, { color: palette.text }]}>
        Scan <Text style={{ color: palette.primary }}>Reader</Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  name: { fontSize: 20, fontWeight: '700', letterSpacing: 0.2, includeFontPadding: false },
});
