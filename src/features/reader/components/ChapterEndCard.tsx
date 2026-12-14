import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/Text';

import type { Chapter } from '@/api/mangadex';
import { formatChapterLabel, formatGroups } from '@/features/catalog/chapters';

interface Props {
  current: Chapter | undefined;
  next: Chapter | undefined;
  onNext: (chapter: Chapter) => void;
  onBack: () => void;
}

export function ChapterEndCard({ current, next, onNext, onBack }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Fin du chapitre</Text>
      {current && (
        <Text style={styles.meta}>
          {formatChapterLabel(current)} · {formatGroups(current)}
        </Text>
      )}
      <Text style={styles.meta}>Source : MangaDex</Text>
      {next ? (
        <Pressable accessibilityRole="button" onPress={() => onNext(next)} style={[styles.button, styles.primary]}>
          <Text style={styles.primaryText}>Chapitre suivant · {formatChapterLabel({ ...next, title: null })}</Text>
          <Text style={styles.buttonMeta}>{formatGroups(next)}</Text>
        </Pressable>
      ) : (
        <Text style={styles.meta}>Vous êtes à jour sur cette série.</Text>
      )}
      <Pressable accessibilityRole="button" onPress={onBack} style={styles.button}>
        <Text style={styles.secondaryText}>Retour à la série</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24, backgroundColor: '#000' },
  title: { color: '#fff', fontSize: 22, fontWeight: '700' },
  meta: { color: '#aaa', fontSize: 13, textAlign: 'center' },
  button: { paddingHorizontal: 20, paddingVertical: 12, borderRadius: 10, alignItems: 'center', minWidth: 240 },
  primary: { backgroundColor: '#FF7043', marginTop: 12 },
  primaryText: { color: '#14141A', fontWeight: '700', fontSize: 15 },
  buttonMeta: { color: '#14141A', fontSize: 12, marginTop: 2 },
  secondaryText: { color: '#ddd', fontWeight: '600' },
});
