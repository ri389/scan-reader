/**
 * Local blocklist: series or scanlation groups listed here are hidden everywhere
 * in the app (search, home, chapter lists). Edit this file to honour takedown
 * requests from authors, publishers or groups.
 */
export interface Blocklist {
  /** MangaDex series ids. */
  mangaIds: readonly string[];
  /** Case-insensitive title fragments. */
  titles: readonly string[];
  /** MangaDex scanlation group ids. */
  groupIds: readonly string[];
  /** Case-insensitive exact group names. */
  groupNames: readonly string[];
}

export const BLOCKLIST: Blocklist = {
  mangaIds: [],
  titles: [],
  groupIds: [],
  groupNames: [],
};
