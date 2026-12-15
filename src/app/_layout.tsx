import { QueryClientProvider } from '@tanstack/react-query';
import { DarkTheme, DefaultTheme, SplashScreen, Stack, ThemeProvider } from 'expo-router';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { ActionSheetHost } from '@/components/ActionSheet';
import { restoreQueue } from '@/features/downloads/engine';
import { migrateLegacyPositions } from '@/features/library/legacy';
import { UpdateBanner } from '@/features/updates/components/UpdateBanner';
import { queryClient } from '@/lib/queryClient';
import { palettes, useColorMode } from '@/theme';
import { fontFamilies } from '@/theme/fonts';
import { FONT_FILES } from '@/theme/fontFiles';

void SplashScreen.preventAutoHideAsync();

const navigationFonts = {
  regular: { fontFamily: fontFamilies.regular, fontWeight: 'normal' },
  medium: { fontFamily: fontFamilies.medium, fontWeight: 'normal' },
  bold: { fontFamily: fontFamilies.bold, fontWeight: 'normal' },
  heavy: { fontFamily: fontFamilies.extrabold, fontWeight: 'normal' },
} as const;

export default function RootLayout() {
  const mode = useColorMode();
  const [fontsLoaded, fontError] = useFonts(FONT_FILES);
  const ready = fontsLoaded || fontError !== null;

  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);

  useEffect(() => {
    void migrateLegacyPositions().catch(() => undefined);
    restoreQueue();
  }, []);

  const theme = useMemo(() => {
    const base = mode === 'dark' ? DarkTheme : DefaultTheme;
    const palette = palettes[mode];
    return {
      ...base,
      fonts: navigationFonts,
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

  if (!ready) return null;

  return (
    <GestureHandlerRootView style={styles.root}>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider value={theme}>
          <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
          <Stack>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="manga/[id]" options={{ title: '', headerBackTitle: 'Retour' }} />
            <Stack.Screen name="about" options={{ title: 'À propos', headerBackTitle: 'Retour' }} />
            <Stack.Screen
              name="reader/[chapterId]"
              options={{ headerShown: false, animation: 'fade', contentStyle: { backgroundColor: '#000' } }}
            />
          </Stack>
          <UpdateBanner />
          <ActionSheetHost />
        </ThemeProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
