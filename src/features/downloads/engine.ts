import { File } from 'expo-file-system';
import { create } from 'zustand';

import { mangadex } from '@/api/mangadex';
import type { DownloadRow } from '@/db/schema';

import { CHAPTER_PAUSE_MS, PAGE_ATTEMPTS, PAGE_PAUSE_MS, pageFileName, retryDelay } from './logic';
import {
  downloadsOfManga,
  getDownload,
  nextQueued,
  removeDownloads,
  setAllStatus,
  setStatus,
  updateDownload,
} from './repository';
import {
  chapterSize,
  deleteChapterFiles,
  deleteCover,
  ensureChapterDirectory,
  pageFile,
  saveCover,
} from './storage';

interface QueueState {
  /** Chapter being downloaded right now. */
  activeId: string | null;
}

/** Runtime state of the download queue (the queue itself is persisted in SQLite). */
export const useDownloadQueue = create<QueueState>(() => ({ activeId: null }));

let running = false;
let controller: AbortController | null = null;

const wait = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve) => {
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener('abort', () => {
      clearTimeout(timer);
      resolve();
    });
  });

const errorMessage = (error: unknown) =>
  error instanceof Error && error.message ? error.message : 'Erreur inconnue';

/** Downloads one page through a temporary file so a cut transfer never looks complete. */
async function downloadPage(url: string, target: File, signal: AbortSignal) {
  const partial = new File(target.parentDirectory, `${target.name}.part`);
  if (partial.exists) partial.delete();
  await File.downloadFileAsync(url, partial, { idempotent: true, signal });
  if (target.exists) target.delete();
  partial.moveSync(target);
}

async function downloadChapter(row: DownloadRow) {
  const chapterId = row.chapterId;
  const abort = new AbortController();
  controller = abort;
  const { signal } = abort;
  useDownloadQueue.setState({ activeId: chapterId });
  updateDownload(chapterId, { status: 'downloading', error: null });

  try {
    let pages = await mangadex.getChapterPages(chapterId, row.quality, signal);
    if (pages.urls.length === 0) throw new Error('Ce chapitre ne contient aucune page.');
    const files = pages.urls.map((url, index) => pageFileName(index, url));
    updateDownload(chapterId, { totalPages: files.length, files });
    ensureChapterDirectory(chapterId);

    if (row.coverUrl?.startsWith('http')) {
      const cover = await saveCover(row.mangaId, row.coverUrl);
      if (cover && cover !== row.coverUrl) {
        for (const other of downloadsOfManga(row.mangaId)) updateDownload(other.chapterId, { coverUrl: cover });
      }
    }

    let downloaded = 0;
    for (const [index, name] of files.entries()) {
      if (signal.aborted) return;
      const target = pageFile(chapterId, name);
      if (target.exists && target.size > 0) {
        downloaded++;
        continue;
      }
      for (let attempt = 0; ; attempt++) {
        try {
          await downloadPage(pages.urls[index]!, target, signal);
          break;
        } catch (error) {
          if (signal.aborted) return;
          if (attempt + 1 >= PAGE_ATTEMPTS) throw error;
          await wait(retryDelay(attempt), signal);
          // The MangaDex@Home node may have expired or failed: ask for a new one.
          pages = await mangadex.getChapterPages(chapterId, row.quality, signal);
        }
      }
      downloaded++;
      updateDownload(chapterId, { downloadedPages: downloaded });
      await wait(PAGE_PAUSE_MS, signal);
    }

    if (signal.aborted) return;
    updateDownload(chapterId, {
      status: 'done',
      downloadedPages: files.length,
      bytes: chapterSize(chapterId, files),
    });
  } catch (error) {
    if (signal.aborted) return;
    updateDownload(chapterId, { status: 'error', error: errorMessage(error) });
  } finally {
    if (controller === abort) controller = null;
    useDownloadQueue.setState({ activeId: null });
  }
}

async function runQueue() {
  for (let row = nextQueued(); row; row = nextQueued()) {
    await downloadChapter(row);
    if (nextQueued()) await wait(CHAPTER_PAUSE_MS);
  }
}

/** Starts processing the queue if it is not already running. */
export function startQueue() {
  if (running) return;
  running = true;
  void runQueue().finally(() => {
    running = false;
    // Something may have been queued while the last chapter finished.
    if (nextQueued()) startQueue();
  });
}

function abortIfActive(chapterIds: readonly string[]) {
  const active = useDownloadQueue.getState().activeId;
  if (active && chapterIds.includes(active)) controller?.abort();
}

/** Called once at startup: downloads cut by the app being closed start again. */
export function restoreQueue() {
  setAllStatus('queued', ['downloading']);
  startQueue();
}

export function pauseDownloads(chapterIds: readonly string[]) {
  setStatus(chapterIds, 'paused', ['queued', 'downloading']);
  abortIfActive(chapterIds);
}

export function resumeDownloads(chapterIds: readonly string[]) {
  setStatus(chapterIds, 'queued', ['paused', 'error']);
  startQueue();
}

export function pauseAll() {
  setAllStatus('paused', ['queued', 'downloading']);
  controller?.abort();
}

export function resumeAll() {
  setAllStatus('queued', ['paused', 'error']);
  startQueue();
}

export function deleteDownloads(chapterIds: readonly string[]) {
  abortIfActive(chapterIds);
  const mangaIds = new Set(
    chapterIds.map((id) => getDownload(id)?.mangaId).filter((id): id is string => Boolean(id)),
  );
  removeDownloads(chapterIds);
  chapterIds.forEach(deleteChapterFiles);
  // Drop the saved cover once a series has no download left.
  for (const mangaId of mangaIds) {
    if (downloadsOfManga(mangaId).length === 0) deleteCover(mangaId);
  }
}
