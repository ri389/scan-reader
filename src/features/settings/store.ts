import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { ImageQuality } from '@/api/mangadex';
import type { LibrarySort } from '@/features/library/logic';

export type PreferredLanguage = 'fr' | 'en';
export type ReadingMode = 'paged' | 'vertical';
export type ReadingDirection = 'ltr' | 'rtl';
export type ThemePreference = 'system' | 'light' | 'dark';

export interface Settings {
  preferredLanguage: PreferredLanguage;
  readingMode: ReadingMode;
  readingDirection: ReadingDirection;
  imageQuality: ImageQuality;
  theme: ThemePreference;
  librarySort: LibrarySort;
}

interface SettingsState extends Settings {
  update: (patch: Partial<Settings>) => void;
  reset: () => void;
}

export const DEFAULT_SETTINGS: Settings = {
  preferredLanguage: 'fr',
  readingMode: 'paged',
  readingDirection: 'rtl',
  imageQuality: 'data',
  theme: 'system',
  librarySort: 'recent',
};

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,
      update: (patch) => set(patch),
      reset: () => set(DEFAULT_SETTINGS),
    }),
    {
      name: 'settings',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ update: _update, reset: _reset, ...settings }) => settings,
    },
  ),
);

/** Preferred language first, the other one as fallback. */
export function languageOrder(preferred: PreferredLanguage): PreferredLanguage[] {
  return preferred === 'fr' ? ['fr', 'en'] : ['en', 'fr'];
}

const LANGUAGE_ORDERS: Record<PreferredLanguage, readonly PreferredLanguage[]> = {
  fr: languageOrder('fr'),
  en: languageOrder('en'),
};

/** Stable (referentially equal) language order for the current preference. */
export const useLanguageOrder = () => LANGUAGE_ORDERS[useSettings((s) => s.preferredLanguage)];
