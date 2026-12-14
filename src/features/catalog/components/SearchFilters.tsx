import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Text } from '@/components/Text';

import type { MangaStatus } from '@/api/mangadex';
import { Chip } from '@/components/Chip';
import { spacing, usePalette } from '@/theme';

import { useGenreTags } from '../hooks';
import { STATUS_LABELS } from '../labels';

export type LanguageFilter = 'fr' | 'en' | 'all';

export interface SearchFilterValues {
  status: MangaStatus[];
  language: LanguageFilter;
  tagIds: string[];
}

const LANGUAGE_OPTIONS: { value: LanguageFilter; label: string }[] = [
  { value: 'fr', label: 'Français' },
  { value: 'en', label: 'Anglais' },
  { value: 'all', label: 'FR ou EN' },
];

const toggle = <T,>(list: T[], value: T) =>
  list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

interface Props {
  value: SearchFilterValues;
  onChange: (value: SearchFilterValues) => void;
}

export function SearchFilters({ value, onChange }: Props) {
  const palette = usePalette();
  const [showGenres, setShowGenres] = useState(false);
  const genres = useGenreTags();

  return (
    <View style={styles.container}>
      <FilterRow label="Langue">
        {LANGUAGE_OPTIONS.map((option) => (
          <Chip
            key={option.value}
            label={option.label}
            selected={value.language === option.value}
            onPress={() => onChange({ ...value, language: option.value })}
          />
        ))}
      </FilterRow>
      <FilterRow label="Statut">
        {(Object.keys(STATUS_LABELS) as MangaStatus[]).map((status) => (
          <Chip
            key={status}
            label={STATUS_LABELS[status]}
            selected={value.status.includes(status)}
            onPress={() => onChange({ ...value, status: toggle(value.status, status) })}
          />
        ))}
      </FilterRow>

      <Pressable
        accessibilityRole="button"
        onPress={() => setShowGenres((v) => !v)}
        style={styles.genreToggle}
      >
        <Text style={{ color: palette.primary, fontWeight: '600' }}>
          {showGenres ? 'Masquer les genres' : 'Genres'}
          {value.tagIds.length ? ` (${value.tagIds.length})` : ''}
        </Text>
      </Pressable>
      {showGenres && (
        <View style={styles.genres}>
          {genres.isPending && <Text style={{ color: palette.textMuted }}>Chargement…</Text>}
          {genres.isError && <Text style={{ color: palette.danger }}>Genres indisponibles.</Text>}
          {genres.data?.map((tag) => (
            <Chip
              key={tag.id}
              label={tag.name}
              selected={value.tagIds.includes(tag.id)}
              onPress={() => onChange({ ...value, tagIds: toggle(value.tagIds, tag.id) })}
            />
          ))}
        </View>
      )}
    </View>
  );
}

function FilterRow({ label, children }: { label: string; children: React.ReactNode }) {
  const palette = usePalette();
  return (
    <View style={styles.row}>
      <Text style={[styles.rowLabel, { color: palette.textMuted }]}>{label}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {children}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.sm, paddingHorizontal: spacing.lg },
  row: { gap: spacing.xs },
  rowLabel: { fontSize: 12, fontWeight: '600', textTransform: 'uppercase' },
  chips: { gap: spacing.sm },
  genreToggle: { paddingVertical: spacing.xs, alignSelf: 'flex-start' },
  genres: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
