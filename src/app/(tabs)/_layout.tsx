import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router/tabs';
import type { ComponentProps } from 'react';

import { AppHeaderTitle } from '@/components/AppLogo';
import { useActiveDownloadCount } from '@/features/downloads/hooks';
import { usePalette } from '@/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

function icon(name: IconName) {
  return function TabIcon({ color, size }: { color: unknown; size: number }) {
    return <Ionicons name={name} color={color as string} size={size} />;
  };
}

export default function TabsLayout() {
  const activeDownloads = useActiveDownloadCount();
  const palette = usePalette();
  return (
    <Tabs
      screenOptions={{
        headerTitle: AppHeaderTitle,
        headerTitleAlign: 'left',
        headerShadowVisible: false,
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Accueil', tabBarIcon: icon('home-outline') }} />
      <Tabs.Screen name="search" options={{ title: 'Recherche', tabBarIcon: icon('search-outline') }} />
      <Tabs.Screen name="library" options={{ title: 'Bibliothèque', tabBarIcon: icon('library-outline') }} />
      <Tabs.Screen
        name="downloads"
        options={{
          title: 'Téléchargements',
          tabBarLabel: 'Hors ligne',
          tabBarIcon: icon('download-outline'),
          tabBarBadge: activeDownloads > 0 ? activeDownloads : undefined,
          tabBarBadgeStyle: { backgroundColor: palette.primary, color: palette.onPrimary },
        }}
      />
      <Tabs.Screen name="settings" options={{ title: 'Paramètres', tabBarIcon: icon('settings-outline') }} />
    </Tabs>
  );
}
