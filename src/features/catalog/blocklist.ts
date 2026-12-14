import type { Chapter, Manga } from '@/api/mangadex';
import { BLOCKLIST, type Blocklist } from '@/config/blocklist';

export function isMangaBlocked(manga: Pick<Manga, 'id' | 'title'>, list: Blocklist = BLOCKLIST) {
  if (list.mangaIds.includes(manga.id)) return true;
  const title = manga.title.toLowerCase();
  return list.titles.some((fragment) => fragment && title.includes(fragment.toLowerCase()));
}

export function isChapterBlocked(chapter: Pick<Chapter, 'groups'>, list: Blocklist = BLOCKLIST) {
  const names = list.groupNames.map((name) => name.toLowerCase());
  return chapter.groups.some(
    (group) => list.groupIds.includes(group.id) || names.includes(group.name.toLowerCase()),
  );
}

export const filterManga = <T extends Pick<Manga, 'id' | 'title'>>(items: T[], list?: Blocklist) =>
  items.filter((item) => !isMangaBlocked(item, list));

export const filterChapters = <T extends Pick<Chapter, 'groups'>>(items: T[], list?: Blocklist) =>
  items.filter((item) => !isChapterBlocked(item, list));
