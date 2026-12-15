import Constants from 'expo-constants';
import { router, useFocusEffect } from 'expo-router';
import { ScrollView, StyleSheet } from 'react-native';

import { confirmAction } from '@/components/ActionSheet';
import { Text } from '@/components/Text';
import { useDownloadGroups } from '@/features/downloads/hooks';
import { formatBytes } from '@/features/downloads/logic';
import { OptionGroup } from '@/features/settings/components/OptionGroup';
import { SettingsRow, SettingsSection } from '@/features/settings/components/SettingsSection';
import { useImageCache } from '@/features/settings/imageCache';
import { useSettings } from '@/features/settings/store';
import { spacing, usePalette } from '@/theme';

export default function SettingsScreen() {
  const palette = usePalette();
  const settings = useSettings();
  const cache = useImageCache();
  const { totals } = useDownloadGroups();
  const version = Constants.expoConfig?.version ?? '—';

  useFocusEffect(cache.refresh);

  const clearCache = () =>
    confirmAction({
      title: 'Vider le cache des images ?',
      message:
        'Les couvertures et les pages lues en ligne seront retéléchargées au besoin. Vos chapitres hors ligne ne sont pas touchés.',
      confirmLabel: 'Vider le cache',
      icon: 'trash-outline',
      onConfirm: () => void cache.clear(),
    });

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <SettingsSection title="Lecture">
        <OptionGroup
          icon="language-outline"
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
          icon="book-outline"
          title="Mode de lecture par défaut"
          options={[
            { value: 'paged', label: 'Page par page' },
            { value: 'vertical', label: 'Défilement (webtoon)' },
          ]}
          value={settings.readingMode}
          onChange={(readingMode) => settings.update({ readingMode })}
        />
        <OptionGroup
          icon="swap-horizontal-outline"
          title="Sens de lecture"
          description="En mode page par page."
          options={[
            { value: 'rtl', label: 'Droite → gauche' },
            { value: 'ltr', label: 'Gauche → droite' },
          ]}
          value={settings.readingDirection}
          onChange={(readingDirection) => settings.update({ readingDirection })}
        />
        <OptionGroup
          icon="image-outline"
          title="Qualité d'image"
          description="Aussi utilisée pour les téléchargements."
          options={[
            { value: 'data', label: 'Normale' },
            { value: 'data-saver', label: 'Économie de données' },
          ]}
          value={settings.imageQuality}
          onChange={(imageQuality) => settings.update({ imageQuality })}
        />
      </SettingsSection>

      <SettingsSection title="Apparence">
        <OptionGroup
          icon="contrast-outline"
          title="Thème"
          options={[
            { value: 'system', label: 'Système' },
            { value: 'light', label: 'Clair' },
            { value: 'dark', label: 'Sombre' },
          ]}
          value={settings.theme}
          onChange={(theme) => settings.update({ theme })}
        />
      </SettingsSection>

      <SettingsSection title="Stockage">
        <SettingsRow
          icon="cloud-download-outline"
          title="Chapitres hors ligne"
          subtitle={
            totals.done > 0
              ? `${totals.done} chapitre${totals.done > 1 ? 's' : ''} téléchargé${totals.done > 1 ? 's' : ''}`
              : 'Aucun chapitre téléchargé'
          }
          value={totals.bytes > 0 ? formatBytes(totals.bytes) : undefined}
          onPress={() => router.navigate('/downloads')}
          chevron
        />
        <SettingsRow
          icon="trash-outline"
          title="Vider le cache des images"
          subtitle="Couvertures et pages lues en ligne"
          value={formatBytes(cache.bytes)}
          busy={cache.isClearing}
          onPress={clearCache}
        />
      </SettingsSection>

      <SettingsSection title="Application">
        <SettingsRow
          icon="information-circle-outline"
          title="À propos"
          subtitle="Confidentialité, conditions d'utilisation, crédits"
          onPress={() => router.push('/about')}
          chevron
        />
      </SettingsSection>

      <Text style={[styles.footer, { color: palette.textMuted }]}>
        Scan Reader {version}
        {'\n'}Contenus fournis par MangaDex et les groupes de scantrad.{'\n'}Application gratuite, sans
        publicité.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.xl, paddingBottom: spacing.xl * 2 },
  footer: { fontSize: 12, lineHeight: 18, textAlign: 'center' },
});
