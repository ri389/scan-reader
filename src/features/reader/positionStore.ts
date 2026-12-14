import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

/**
 * Last read page per chapter.
 * Temporary storage: moves to the SQLite progress table with the library feature.
 */
export interface ReadingPosition {
  mangaId: string | null;
  page: number;
  pageCount: number;
  completed: boolean;
  updatedAt: number;
}

interface PositionState {
  positions: Record<string, ReadingPosition>;
  save: (chapterId: string, position: Omit<ReadingPosition, 'updatedAt'>) => void;
}

const MAX_ENTRIES = 500;

export function prunePositions(
  positions: Record<string, ReadingPosition>,
  max = MAX_ENTRIES,
): Record<string, ReadingPosition> {
  const entries = Object.entries(positions);
  if (entries.length <= max) return positions;
  return Object.fromEntries(entries.sort(([, a], [, b]) => b.updatedAt - a.updatedAt).slice(0, max));
}

export const useReadingPositions = create<PositionState>()(
  persist(
    (set) => ({
      positions: {},
      save: (chapterId, position) =>
        set((state) => {
          const previous = state.positions[chapterId];
          const next: ReadingPosition = {
            ...position,
            // Once finished, a chapter stays finished even if re-read partially.
            completed: position.completed || Boolean(previous?.completed),
            updatedAt: Date.now(),
          };
          return { positions: prunePositions({ ...state.positions, [chapterId]: next }) };
        }),
    }),
    {
      name: 'reading-positions',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ positions }) => ({ positions }),
    },
  ),
);

export const useReadingPosition = (chapterId: string) =>
  useReadingPositions((state) => state.positions[chapterId]);
