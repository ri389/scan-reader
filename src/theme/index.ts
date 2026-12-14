import { useColorScheme } from 'react-native';

import { useSettings } from '@/features/settings/store';

export interface Palette {
  background: string;
  surface: string;
  surfaceAlt: string;
  text: string;
  textMuted: string;
  primary: string;
  onPrimary: string;
  border: string;
  danger: string;
}

export const palettes: Record<'light' | 'dark', Palette> = {
  light: {
    background: '#F7F7F9',
    surface: '#FFFFFF',
    surfaceAlt: '#ECECF1',
    text: '#14141A',
    textMuted: '#62626E',
    primary: '#E4572E',
    onPrimary: '#FFFFFF',
    border: '#DCDCE3',
    danger: '#C62828',
  },
  dark: {
    background: '#0F0F13',
    surface: '#1A1A21',
    surfaceAlt: '#26262F',
    text: '#F1F1F5',
    textMuted: '#A0A0AD',
    primary: '#FF7043',
    onPrimary: '#14141A',
    border: '#2E2E38',
    danger: '#EF5350',
  },
};

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 } as const;
export const radius = { sm: 6, md: 10, lg: 16, pill: 999 } as const;

export function useColorMode(): 'light' | 'dark' {
  const system = useColorScheme();
  const preference = useSettings((s) => s.theme);
  if (preference === 'system') return system === 'dark' ? 'dark' : 'light';
  return preference;
}

export function usePalette(): Palette {
  return palettes[useColorMode()];
}
