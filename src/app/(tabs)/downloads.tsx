import Ionicons from '@expo/vector-icons/Ionicons';
import { FlashList } from '@shopify/flash-list';
import { router } from 'expo-router';
import { useCallback, useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { confirmAction, showActionSheet } from '@/components/ActionSheet';
import { LoadingView } from '@/components/StateViews';
import { Text } from '@/components/Text';
import type { DownloadRow } from '@/db/schema';
import { formatChapterLabel } from '@/features/catalog/chapters';
import {
  deleteDownloads,
  pauseAll,
  pauseDownloads,
  resumeAll,
  resumeDownloads,
} from '@/features/downloads/actions';
import { DownloadChapterRow } from '@/features/downloads/components/DownloadChapterRow';
import { DownloadSeriesHeader } from '@/features/downloads/components/DownloadSeriesHeader';
import { useDownloadGroups } from '@/features/downloads/hooks';
import { type DownloadGroup, formatBytes } from '@/features/downloads/logic';
import { availableSpace } from '@/features/downloads/storage';
import { radius, spacing, usePalette } from '@/theme';

type Item =
  | { type: 'series'; key: string; group: DownloadGroup }
  | { type: 'chapter'; key: string; row: DownloadRow };

const chapterLabel = (row: DownloadRow) =>
  formatChapterLabel({ number: row.chapterNumber, volume: row.chapterVolume, title: row.chapterTitle });

export default function DownloadsScreen() {
  const palette = usePalette();
  const { groups, totals, isLoaded } = useDownloadGroups();

  const items = useMemo<Item[]>(
    () =>
      groups.flatMap((group) => [
        { type: 'series' as const, key: `s-${group.mangaId}`, group },
        ...group.rows.map((row) => ({ type: 'chapter' as const, key: row.chapterId, row })),
      ]),
    [groups],
  );

  const openReader = useCallback((row: DownloadRow) => {
    router.push({ pathname: '/reader/[chapterId]', params: { chapterId: row.chapterId } });
  }, []);

  const confirmDelete = useCallback((row: DownloadRow) => {
    confirmAction({
      title: 'Supprimer le téléchargement ?',
      message: `${chapterLabel(row)} de « ${row.mangaTitle} » ne sera plus disponible hors ligne.`,
      confirmLabel: 'Supprimer',
      onConfirm: () => deleteDownloads([row.chapterId]),
    });
  }, []);

  const toggleRow = useCallback(
    (row: DownloadRow) => {
      if (row.status === 'done') confirmDelete(row);
      else if (row.status === 'paused' || row.status === 'error') resumeDownloads([row.chapterId]);
      else pauseDownloads([row.chapterId]);
    },
    [confirmDelete],
  );

  const rowMenu = useCallback(
    (row: DownloadRow) => {
      showActionSheet({
        title: chapterLabel(row),
        subtitle: row.error ? `Erreur : ${row.error}` : row.mangaTitle,
        actions: [
          ...(row.status === 'done'
            ? [{ label: 'Lire', icon: 'book-outline' as const, onPress: () => openReader(row) }]
            : row.status === 'paused' || row.status === 'error'
              ? [
                  {
                    label: row.status === 'error' ? 'Réessayer' : 'Reprendre',
                    icon: 'refresh-outline' as const,
                    onPress: () => resumeDownloads([row.chapterId]),
                  },
                ]
              : [
                  {
                    label: 'Mettre en pause',
                    icon: 'pause-outline' as const,
                    onPress: () => pauseDownloads([row.chapterId]),
                  },
                ]),
          {
            label: row.status === 'done' ? 'Supprimer le téléchargement' : 'Annuler le téléchargement',
            icon: 'trash-outline' as const,
            destructive: true,
            onPress: () => deleteDownloads([row.chapterId]),
          },
        ],
      });
    },
    [openReader],
  );

  const seriesMenu = useCallback((group: DownloadGroup) => {
    const ids = group.rows.map((row) => row.chapterId);
    showActionSheet({
      title: group.title,
      subtitle: `${group.done}/${group.rows.length} chapitres téléchargés · ${formatBytes(group.bytes)}`,
      actions: [
        {
          label: 'Ouvrir la série',
          icon: 'open-outline',
          onPress: () => router.push({ pathname: '/manga/[id]', params: { id: group.mangaId } }),
        },
        {
          label: 'Tout supprimer pour cette série',
          description: 'Libère l’espace occupé par ses chapitres',
          icon: 'trash-outline',
          destructive: true,
          onPress: () =>
            confirmAction({
              title: 'Tout supprimer ?',
              message: `Les ${group.rows.length} chapitres de « ${group.title} » seront supprimés de l’appareil.`,
              confirmLabel: 'Tout supprimer',
              onConfirm: () => deleteDownloads(ids),
            }),
        },
      ],
    });
  }, []);

  if (!isLoaded) return <LoadingView />;

  if (items.length === 0) {
    return (
      <View style={styles.empty}>
        <View style={[styles.emptyIcon, { backgroundColor: palette.surfaceAlt }]}>
          <Ionicons name="cloud-download-outline" size={36} color={palette.primary} />
        </View>
        <Text style={[styles.emptyTitle, { color: palette.text }]}>Aucun chapitre hors ligne</Text>
        <Text style={[styles.emptyText, { color: palette.textMuted }]}>
          Sur la page d’une série, touche l’icône de téléchargement d’un chapitre, ou le bouton à côté de
          « Suivre » pour en télécharger plusieurs.
        </Text>
      </View>
    );
  }

  const canPause = totals.active > 0;
  const canResume = !canPause && totals.paused > 0;

  return (
    <FlashList
      data={items}
      keyExtractor={(item) => item.key}
      getItemType={(item) => item.type}
      contentContainerStyle={styles.list}
      ListHeaderComponent={
        <View style={[styles.summary, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <View style={styles.summaryText}>
            <Text style={[styles.summaryTitle, { color: palette.text }]}>
              {totals.done > 0
                ? `${totals.done} chapitre${totals.done > 1 ? 's' : ''} · ${formatBytes(totals.bytes)}`
                : 'Aucun chapitre terminé'}
            </Text>
            <Text style={[styles.summaryMeta, { color: palette.textMuted }]}>
              {canPause
                ? `${totals.active} en cours ou en attente`
                : `${formatBytes(availableSpace())} libres sur l’appareil`}
            </Text>
          </View>
          {(canPause || canResume) && (
            <Pressable
              accessibilityRole="button"
              onPress={canPause ? pauseAll : resumeAll}
              style={({ pressed }) => [
                styles.summaryButton,
                { backgroundColor: palette.primary, opacity: pressed ? 0.8 : 1 },
              ]}
            >
              <Ionicons name={canPause ? 'pause' : 'play'} size={16} color={palette.onPrimary} />
              <Text style={[styles.summaryButtonText, { color: palette.onPrimary }]}>
                {canPause ? 'Tout suspendre' : 'Tout reprendre'}
              </Text>
            </Pressable>
          )}
        </View>
      }
      renderItem={({ item }) =>
        item.type === 'series' ? (
          <DownloadSeriesHeader group={item.group} onPress={seriesMenu} />
        ) : (
          <DownloadChapterRow
            row={item.row}
            label={chapterLabel(item.row)}
            onPress={item.row.status === 'done' ? openReader : rowMenu}
            onLongPress={rowMenu}
            onToggle={toggleRow}
          />
        )
      }
    />
  );
}

const styles = StyleSheet.create({
  list: { paddingBottom: spacing.xl },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl, gap: spacing.md },
  emptyIcon: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { fontSize: 18, fontWeight: '700' },
  emptyText: { fontSize: 14, lineHeight: 21, textAlign: 'center' },
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    margin: spacing.lg,
    marginBottom: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
  },
  summaryText: { flex: 1, gap: 2 },
  summaryTitle: { fontSize: 15, fontWeight: '700' },
  summaryMeta: { fontSize: 12 },
  summaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.md,
    minHeight: 40,
    borderRadius: radius.md,
  },
  summaryButtonText: { fontSize: 13, fontWeight: '700' },
});
