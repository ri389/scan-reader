import { fontFamilyForWeight, withAppFont } from '../fonts';

describe('fontFamilyForWeight', () => {
  it('maps weights to Poppins families', () => {
    expect(fontFamilyForWeight(undefined)).toBe('Poppins_400Regular');
    expect(fontFamilyForWeight('normal')).toBe('Poppins_400Regular');
    expect(fontFamilyForWeight('500')).toBe('Poppins_500Medium');
    expect(fontFamilyForWeight('600')).toBe('Poppins_600SemiBold');
    expect(fontFamilyForWeight('bold')).toBe('Poppins_700Bold');
    expect(fontFamilyForWeight(800)).toBe('Poppins_800ExtraBold');
    expect(fontFamilyForWeight('900')).toBe('Poppins_800ExtraBold');
  });
});

describe('withAppFont', () => {
  it('replaces fontWeight by the matching family', () => {
    expect(withAppFont({ fontSize: 14, fontWeight: '700' })).toEqual({
      includeFontPadding: false,
      fontSize: 14,
      fontFamily: 'Poppins_700Bold',
    });
  });

  it('keeps an explicit font family', () => {
    expect(withAppFont({ fontFamily: 'monospace' })).toEqual({ fontFamily: 'monospace' });
  });

  it('handles missing styles', () => {
    expect(withAppFont(null)).toEqual({ includeFontPadding: false, fontFamily: 'Poppins_400Regular' });
  });
});
