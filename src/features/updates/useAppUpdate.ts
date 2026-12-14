import * as Updates from 'expo-updates';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { shouldCheckOnForeground } from './policy';

export type UpdateCheckOutcome = 'unsupported' | 'up-to-date' | 'downloaded' | 'error';

/** Over-the-air updates are only active in release builds with expo-updates enabled. */
export const updatesSupported = Updates.isEnabled && !__DEV__;

async function checkAndFetch(): Promise<UpdateCheckOutcome> {
  if (!updatesSupported) return 'unsupported';
  try {
    const result = await Updates.checkForUpdateAsync();
    if (!result.isAvailable) return 'up-to-date';
    await Updates.fetchUpdateAsync();
    return 'downloaded';
  } catch {
    return 'error';
  }
}

export function useAppUpdate() {
  const state = Updates.useUpdates();
  const [lastOutcome, setLastOutcome] = useState<UpdateCheckOutcome | null>(null);

  const check = useCallback(async () => {
    const outcome = await checkAndFetch();
    setLastOutcome(outcome);
    return outcome;
  }, []);

  const restart = useCallback(() => {
    void Updates.reloadAsync();
  }, []);

  return {
    current: state.currentlyRunning,
    isPending: state.isUpdatePending,
    isBusy: state.isChecking || state.isDownloading,
    lastOutcome,
    check,
    restart,
  };
}

/** Silently checks for a new update whenever the app comes back to the foreground. */
export function useForegroundUpdateCheck() {
  const lastCheck = useRef<number | null>(null);

  useEffect(() => {
    if (!updatesSupported) return;
    // The launch itself already triggers a check (checkAutomatically: ON_LOAD).
    lastCheck.current = Date.now();
    const subscription = AppState.addEventListener('change', (status) => {
      if (status !== 'active') return;
      const now = Date.now();
      if (!shouldCheckOnForeground(lastCheck.current, now)) return;
      lastCheck.current = now;
      void checkAndFetch();
    });
    return () => subscription.remove();
  }, []);
}
