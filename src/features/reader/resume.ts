import type { Chapter } from '@/api/mangadex';

import type { ProgressMap } from '@/features/library/logic';

export interface ResumeTarget {
  chapter: Chapter;
  label: 'Commencer la lecture' | 'Continuer la lecture' | 'Relire';
}

/**
 * Picks the chapter the "continue" button opens:
 * the last chapter touched if unfinished, otherwise the one after it,
 * the first chapter for a new series, or the last one when everything is read.
 */
export function pickResumeChapter(
  chapters: Chapter[],
  positions: ProgressMap,
): ResumeTarget | undefined {
  const first = chapters[0];
  if (!first) return undefined;

  let lastIndex = -1;
  let lastUpdated = -1;
  chapters.forEach((chapter, index) => {
    const position = positions[chapter.id];
    // `>=`: chapters marked together share a timestamp, the furthest one wins.
    if (position && position.updatedAt >= lastUpdated) {
      lastUpdated = position.updatedAt;
      lastIndex = index;
    }
  });

  if (lastIndex === -1) return { chapter: first, label: 'Commencer la lecture' };
  const last = chapters[lastIndex]!;
  if (!positions[last.id]!.completed) return { chapter: last, label: 'Continuer la lecture' };
  const following = chapters[lastIndex + 1];
  return following
    ? { chapter: following, label: 'Continuer la lecture' }
    : { chapter: last, label: 'Relire' };
}
