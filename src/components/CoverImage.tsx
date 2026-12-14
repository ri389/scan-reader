import { Image } from 'expo-image';
import { StyleSheet, type StyleProp, type ImageStyle } from 'react-native';

import { coverUrl, type CoverSize } from '@/api/mangadex';
import { radius, usePalette } from '@/theme';

interface Props {
  mangaId: string;
  fileName: string | null;
  size?: CoverSize;
  style?: StyleProp<ImageStyle>;
}

export function CoverImage({ mangaId, fileName, size = 256, style }: Props) {
  const palette = usePalette();
  return (
    <Image
      source={fileName ? { uri: coverUrl(mangaId, fileName, size) } : null}
      recyclingKey={mangaId}
      contentFit="cover"
      transition={150}
      cachePolicy="memory-disk"
      accessibilityIgnoresInvertColors
      style={[styles.cover, { backgroundColor: palette.surfaceAlt }, style]}
    />
  );
}

const styles = StyleSheet.create({
  cover: { aspectRatio: 2 / 3, borderRadius: radius.md },
});
