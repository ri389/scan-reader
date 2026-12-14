import AsyncStorage from '@react-native-async-storage/async-storage';

import { importLegacyPositions } from './repository';

const LEGACY_KEY = 'reading-positions';

/** Moves reading positions from the former key/value store into SQLite, once. */
export async function migrateLegacyPositions(): Promise<void> {
  const raw = await AsyncStorage.getItem(LEGACY_KEY);
  if (!raw) return;
  try {
    const parsed = JSON.parse(raw) as { state?: { positions?: Parameters<typeof importLegacyPositions>[0] } };
    importLegacyPositions(parsed.state?.positions ?? {});
  } finally {
    await AsyncStorage.removeItem(LEGACY_KEY);
  }
}
