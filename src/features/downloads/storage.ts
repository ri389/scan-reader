import { Directory, File, Paths } from 'expo-file-system';

/** Downloaded chapters live in <documents>/downloads/<chapterId>/<page files>. */
const root = () => new Directory(Paths.document, 'downloads');
const coversDir = () => new Directory(root(), 'covers');

export function chapterDirectory(chapterId: string): Directory {
  return new Directory(root(), chapterId);
}

export function ensureChapterDirectory(chapterId: string): Directory {
  const directory = chapterDirectory(chapterId);
  if (!directory.exists) directory.create({ intermediates: true });
  return directory;
}

export function pageFile(chapterId: string, fileName: string): File {
  return new File(chapterDirectory(chapterId), fileName);
}

export function pageUris(chapterId: string, fileNames: readonly string[]): string[] {
  return fileNames.map((name) => pageFile(chapterId, name).uri);
}

export function deleteChapterFiles(chapterId: string) {
  const directory = chapterDirectory(chapterId);
  if (directory.exists) directory.delete();
}

/** Size in bytes of the files of a chapter. */
export function chapterSize(chapterId: string, fileNames: readonly string[]): number {
  return fileNames.reduce((total, name) => {
    const file = pageFile(chapterId, name);
    return total + (file.exists ? file.size : 0);
  }, 0);
}

/** Keeps a local copy of the cover so the downloads screen works offline. */
export async function saveCover(mangaId: string, remoteUrl: string | null): Promise<string | null> {
  if (!remoteUrl) return null;
  try {
    const directory = coversDir();
    if (!directory.exists) directory.create({ intermediates: true });
    const file = new File(directory, `${mangaId}.jpg`);
    if (!file.exists) await File.downloadFileAsync(remoteUrl, file, { idempotent: true });
    return file.uri;
  } catch {
    return remoteUrl;
  }
}

export function deleteCover(mangaId: string) {
  const file = new File(coversDir(), `${mangaId}.jpg`);
  if (file.exists) file.delete();
}

/** Free space on the device, in bytes. */
export const availableSpace = () => Paths.availableDiskSpace;
