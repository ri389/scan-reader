import type { Chapter, ImageQuality } from '@/api/mangadex';

import { startQueue } from './engine';
import { enqueueChapters, type SeriesInfo } from './repository';

/** Queues chapters and starts the downloader. */
export function downloadChapters(series: SeriesInfo, chapters: readonly Chapter[], quality: ImageQuality) {
  enqueueChapters(series, chapters, quality);
  startQueue();
}

export { deleteDownloads, pauseAll, pauseDownloads, resumeAll, resumeDownloads } from './engine';
