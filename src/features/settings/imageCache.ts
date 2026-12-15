import { Directory, Paths } from 'expo-file-system';
import { Image } from 'expo-image';
import { useCallback, useState } from 'react';

/**
 * Bytes used by the image cache. On Android, expo-image (Glide) stores it in
 * <cache>/image_manager_disk_cache; elsewhere the whole cache folder is measured.
 */
export function cacheSize(): number {
  try {
    const images = new Directory(Paths.cache, 'image_manager_disk_cache');
    return (images.exists ? images.size : new Directory(Paths.cache).size) ?? 0;
  } catch {
    return 0;
  }
}

/** Size of the image cache, with an action to empty it. */
export function useImageCache() {
  const [bytes, setBytes] = useState(cacheSize);
  const [isClearing, setClearing] = useState(false);

  const refresh = useCallback(() => setBytes(cacheSize()), []);

  const clear = useCallback(async () => {
    setClearing(true);
    try {
      await Promise.all([Image.clearDiskCache(), Image.clearMemoryCache()]);
    } finally {
      setBytes(cacheSize());
      setClearing(false);
    }
  }, []);

  return { bytes, isClearing, refresh, clear };
}
