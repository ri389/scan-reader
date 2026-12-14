import { FOREGROUND_CHECK_INTERVAL_MS, formatUpdateDate, shouldCheckOnForeground } from '../policy';

describe('shouldCheckOnForeground', () => {
  it('checks when never checked before', () => {
    expect(shouldCheckOnForeground(null, 1000)).toBe(true);
  });

  it('throttles checks within the interval', () => {
    expect(shouldCheckOnForeground(0, FOREGROUND_CHECK_INTERVAL_MS - 1)).toBe(false);
    expect(shouldCheckOnForeground(0, FOREGROUND_CHECK_INTERVAL_MS)).toBe(true);
  });
});

describe('formatUpdateDate', () => {
  it('labels the embedded bundle', () => {
    expect(formatUpdateDate(undefined)).toContain('APK');
  });

  it('formats an update date', () => {
    expect(formatUpdateDate(new Date(2026, 11, 14, 15, 30))).toMatch(/14\/12\/2026/);
  });
});
