import { type ComponentProps, createContext, useContext } from 'react';
import { Text as RNText, TextInput as RNTextInput, StyleSheet } from 'react-native';

import { withAppFont } from '@/theme/fonts';

/** True inside a Text: nested texts inherit the parent font unless they set a weight. */
const InsideText = createContext(false);

/** Drop-in replacement for React Native's Text that uses the app font. */
export function Text({ style, children, ...props }: ComponentProps<typeof RNText>) {
  const nested = useContext(InsideText);
  const flat = StyleSheet.flatten(style);
  const inherit = nested && flat?.fontWeight === undefined && flat?.fontFamily === undefined;
  return (
    <RNText {...props} style={inherit ? flat : withAppFont(flat)}>
      <InsideText.Provider value>{children}</InsideText.Provider>
    </RNText>
  );
}

/** Drop-in replacement for React Native's TextInput that uses the app font. */
export function TextInput({ style, ...props }: ComponentProps<typeof RNTextInput>) {
  return <RNTextInput {...props} style={withAppFont(StyleSheet.flatten(style))} />;
}
