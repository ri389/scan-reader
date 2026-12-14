import type { ReadingDirection } from '@/features/settings/store';

/**
 * The paged reader renders `pageCount` pages followed by an end-of-chapter card.
 * In right-to-left mode the list is reversed, so list indexes and page indexes differ.
 */
export function itemCount(pageCount: number): number {
  return pageCount + 1;
}

export function pageToListIndex(page: number, pageCount: number, direction: ReadingDirection): number {
  const count = itemCount(pageCount);
  const clamped = clamp(page, 0, count - 1);
  return direction === 'rtl' ? count - 1 - clamped : clamped;
}

export function listIndexToPage(index: number, pageCount: number, direction: ReadingDirection): number {
  // The mapping is its own inverse.
  return pageToListIndex(index, pageCount, direction);
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/** URLs to warm up after the current page. */
export function prefetchWindow(urls: readonly string[], current: number, ahead = 4): string[] {
  return urls.slice(current + 1, current + 1 + ahead);
}

export type TapZone = 'previous' | 'menu' | 'next';

/** Left / right thirds turn pages (respecting the reading direction), the middle opens the menu. */
export function tapZone(x: number, width: number, direction: ReadingDirection): TapZone {
  if (width <= 0) return 'menu';
  const ratio = x / width;
  if (ratio > 1 / 3 && ratio < 2 / 3) return 'menu';
  const left = ratio <= 1 / 3;
  if (direction === 'rtl') return left ? 'next' : 'previous';
  return left ? 'previous' : 'next';
}

/** Position to reopen a chapter at; finished chapters restart from the beginning. */
export function resumePage(
  saved: { page: number; completed: boolean } | undefined,
  pageCount: number,
): number {
  if (!saved || saved.completed || pageCount === 0) return 0;
  return clamp(saved.page, 0, pageCount - 1);
}
