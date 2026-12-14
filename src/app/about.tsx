import Constants from 'expo-constants';
import { Linking, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Text } from '@/components/Text';

import { ABOUT_SECTIONS, DEVELOPER_NAME } from '@/features/about/content';
import { UpdateCard } from '@/features/updates/components/UpdateCard';
import { radius, spacing, usePalette } from '@/theme';

export default function AboutScreen() {
  const palette = usePalette();
  const version = Constants.expoConfig?.version ?? '—';

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <Text style={[styles.appName, { color: palette.text }]}>Scan Reader</Text>
        <Text style={[styles.muted, { color: palette.textMuted }]}>
          Version {version} · par {DEVELOPER_NAME}
        </Text>
      </View>

      <UpdateCard />

      {ABOUT_SECTIONS.map((section) => (
        <View
          key={section.id}
          style={[styles.section, { backgroundColor: palette.surface, borderColor: palette.border }]}
        >
          <Text accessibilityRole="header" style={[styles.title, { color: palette.text }]}>
            {section.title}
          </Text>
          {section.paragraphs.map((paragraph, index) => (
            <Text key={index} style={[styles.paragraph, { color: palette.text }]}>
              {paragraph}
            </Text>
          ))}
          {section.links && (
            <View style={styles.links}>
              {section.links.map((link) => (
                <Pressable
                  key={link.url}
                  accessibilityRole="link"
                  onPress={() => void Linking.openURL(link.url)}
                  hitSlop={6}
                >
                  <Text style={[styles.link, { color: palette.primary }]}>{link.label} ↗</Text>
                </Pressable>
              ))}
            </View>
          )}
        </View>
      ))}

      <Text style={[styles.footer, { color: palette.textMuted }]}>
        © {new Date().getFullYear()} {DEVELOPER_NAME}
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xl * 2 },
  hero: { alignItems: 'center', gap: spacing.xs, paddingVertical: spacing.lg },
  appName: { fontSize: 26, fontWeight: '800' },
  muted: { fontSize: 13 },
  section: {
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
  },
  title: { fontSize: 18, fontWeight: '700', marginBottom: spacing.xs },
  paragraph: { fontSize: 14, lineHeight: 21 },
  links: { flexDirection: 'row', gap: spacing.lg, marginTop: spacing.xs },
  link: { fontSize: 14, fontWeight: '600' },
  footer: { textAlign: 'center', fontSize: 12 },
});
