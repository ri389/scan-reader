import { QueryClientProvider } from '@tanstack/react-query';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useMemo } from 'react';

import { queryClient } from '@/lib/queryClient';
import { palettes, useColorMode } from '@/theme';

export default function RootLayout() {
  const mode = useColorMode();
  const theme = useMemo(() => {
    const base = mode === 'dark' ? DarkTheme : DefaultTheme;
    const palette = palettes[mode];
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: palette.primary,
        background: palette.background,
        card: palette.surface,
        text: palette.text,
        border: palette.border,
      },
    };
  }, [mode]);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider value={theme}>
        <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="manga/[id]" options={{ title: '', headerBackTitle: 'Retour' }} />
          <Stack.Screen name="reader/[chapterId]" options={{ title: 'Lecture' }} />
        </Stack>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
