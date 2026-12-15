import type { TextStyle } from 'react-native';

export type FontFamily =
  | 'Poppins_400Regular'
  | 'Poppins_500Medium'
  | 'Poppins_600SemiBold'
  | 'Poppins_700Bold'
  | 'Poppins_800ExtraBold';

export const fontFamilies = {
  regular: 'Poppins_400Regular',
  medium: 'Poppins_500Medium',
  semibold: 'Poppins_600SemiBold',
  bold: 'Poppins_700Bold',
  extrabold: 'Poppins_800ExtraBold',
} as const satisfies Record<string, FontFamily>;

/**
 * Custom fonts ship one file per weight, so a `fontWeight` must be translated
 * into the matching family (Android ignores fontWeight for custom fonts).
 */
export function fontFamilyForWeight(weight: TextStyle['fontWeight']): FontFamily {
  const numeric =
    weight === undefined || weight === 'normal'
      ? 400
      : weight === 'bold'
        ? 700
        : typeof weight === 'number'
          ? weight
          : Number.parseInt(weight, 10);
  if (Number.isNaN(numeric) || numeric < 500) return fontFamilies.regular;
  if (numeric < 600) return fontFamilies.medium;
  if (numeric < 700) return fontFamilies.semibold;
  if (numeric < 800) return fontFamilies.bold;
  return fontFamilies.extrabold;
}

/** Replaces fontWeight by the Poppins family of that weight, unless a family is set. */
export function withAppFont(style: Readonly<TextStyle> | null | undefined): TextStyle {
  const flat = style ?? {};
  if (flat.fontFamily) return flat;
  const { fontWeight, ...rest } = flat;
  // Poppins has tall ascenders: without this Android draws text off-centre.
  return { includeFontPadding: false, ...rest, fontFamily: fontFamilyForWeight(fontWeight) };
}
