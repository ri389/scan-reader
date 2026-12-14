import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Text } from '@/components/Text';

import { OptionGroup } from '@/features/settings/components/OptionGroup';
import { useSettings } from '@/features/settings/store';
import { spacing, usePalette } from '@/theme';

export default function SettingsScreen() {
  const palette = usePalette();
  const settings = useSettings();

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <OptionGroup
        title="Langue préférée"
        description="Les chapitres absents dans cette langue sont proposés dans l'autre."
        options={[
          { value: 'fr', label: 'Français' },
          { value: 'en', label: 'Anglais' },
        ]}
        value={settings.preferredLanguage}
        onChange={(preferredLanguage) => settings.update({ preferredLanguage })}
      />
      <OptionGroup
        title="Mode de lecture par défaut"
        options={[
          { value: 'paged', label: 'Page par page (manga)' },
          { value: 'vertical', label: 'Défilement vertical (webtoon)' },
        ]}
        value={settings.readingMode}
        onChange={(readingMode) => settings.update({ readingMode })}
      />
      <OptionGroup
        title="Sens de lecture (page par page)"
        options={[
          { value: 'rtl', label: 'Droite → gauche' },
          { value: 'ltr', label: 'Gauche → droite' },
        ]}
        value={settings.readingDirection}
        onChange={(readingDirection) => settings.update({ readingDirection })}
      />
      <OptionGroup
        title="Qualité d'image"
        options={[
          { value: 'data', label: 'Normale' },
          { value: 'data-saver', label: 'Économie de données' },
        ]}
        value={settings.imageQuality}
        onChange={(imageQuality) => settings.update({ imageQuality })}
      />
      <OptionGroup
        title="Thème"
        options={[
          { value: 'system', label: 'Système' },
          { value: 'light', label: 'Clair' },
          { value: 'dark', label: 'Sombre' },
        ]}
        value={settings.theme}
        onChange={(theme) => settings.update({ theme })}
      />
      <Pressable
        accessibilityRole="button"
        onPress={() => router.push('/about')}
        style={({ pressed }) => [
          styles.row,
          { borderBottomColor: palette.border },
          pressed && { backgroundColor: palette.surfaceAlt },
        ]}
      >
        <View style={styles.rowText}>
          <Text style={[styles.rowTitle, { color: palette.text }]}>À propos</Text>
          <Text style={[styles.rowSubtitle, { color: palette.textMuted }]}>
            Confidentialité, conditions d&apos;utilisation, crédits
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={palette.textMuted} />
      </Pressable>
      <Text style={[styles.footer, { color: palette.textMuted }]}>
        Contenus fournis par MangaDex et les groupes de scantrad. Application gratuite, sans publicité.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xl },
  footer: { fontSize: 12, textAlign: 'center', marginTop: spacing.xl },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rowText: { flex: 1, gap: 2 },
  rowTitle: { fontSize: 16, fontWeight: '600' },
  rowSubtitle: { fontSize: 13 },
});
