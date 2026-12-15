import Ionicons from '@expo/vector-icons/Ionicons';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/Text';
import type { DownloadRow } from '@/db/schema';
import { usePalette } from '@/theme';

import { downloadRatio, STATUS_LABELS } from '../logic';

interface Props {
  download: DownloadRow | undefined;
  onPress: () => void;
  size?: number;
}

/** Download state of a chapter; tapping it downloads, pauses, resumes or offers to delete. */
export const DownloadButton = memo(function DownloadButton({ download, onPress, size = 36 }: Props) {
  const palette = usePalette();
  const status = download?.status;
  const ratio = download ? downloadRatio(download) : 0;

  let content: React.ReactNode;
  let label: string;
  if (!download) {
    label = 'Télécharger';
    content = <Ionicons name="arrow-down-circle-outline" size={size * 0.72} color={palette.textMuted} />;
  } else if (status === 'done') {
    label = 'Téléchargé, toucher pour supprimer';
    content = <Ionicons name="checkmark-circle" size={size * 0.72} color={palette.primary} />;
  } else if (status === 'error') {
    label = 'Échec, toucher pour réessayer';
    content = <Ionicons name="alert-circle-outline" size={size * 0.72} color={palette.danger} />;
  } else if (status === 'paused') {
    label = 'En pause, toucher pour reprendre';
    content = <Ionicons name="play-circle-outline" size={size * 0.72} color={palette.textMuted} />;
  } else {
    // queued or downloading: ring with the percentage.
    label = `${STATUS_LABELS[status ?? 'queued']}, toucher pour mettre en pause`;
    const percent = Math.round(ratio * 100);
    content = (
      <View
        style={[
          styles.ring,
          {
            width: size * 0.72,
            height: size * 0.72,
            borderRadius: size,
            borderColor: status === 'downloading' ? palette.primary : palette.border,
          },
        ]}
      >
        {status === 'downloading' ? (
          <Text style={[styles.percent, { color: palette.primary }]}>{percent}</Text>
        ) : (
          <Ionicons name="time-outline" size={size * 0.4} color={palette.textMuted} />
        )}
      </View>
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { width: size, height: size, opacity: pressed ? 0.6 : 1 },
      ]}
    >
      {content}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  button: { alignItems: 'center', justifyContent: 'center' },
  ring: { borderWidth: 2.5, alignItems: 'center', justifyContent: 'center' },
  percent: { fontSize: 9, fontWeight: '700' },
});
