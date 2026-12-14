/** Minimum delay between two background update checks triggered by app focus. */
export const FOREGROUND_CHECK_INTERVAL_MS = 10 * 60 * 1000;

export function shouldCheckOnForeground(lastCheck: number | null, now: number): boolean {
  return lastCheck === null || now - lastCheck >= FOREGROUND_CHECK_INTERVAL_MS;
}

export function formatUpdateDate(date: Date | undefined): string {
  if (!date) return 'version d’origine (APK)';
  return date.toLocaleString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
