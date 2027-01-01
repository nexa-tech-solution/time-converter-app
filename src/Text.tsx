import { createContext, useContext, type ComponentProps } from 'react';
import { StyleSheet, Text as NativeText, TextInput as NativeTextInput } from 'react-native';
import { fonts } from './theme';

/** True while the app is in Vietnamese. */
export const VietnameseContext = createContext(false);

// DM Sans has none of these letters; the system would mix another font into the word.
const MISSING_IN_DM_SANS = /[ơưƠƯ₫\u1ea0-\u1ef9]/;

const VIETNAMESE: Record<string, string> = {
  [fonts.regular]: 'BeVietnamPro-Regular',
  [fonts.medium]: 'BeVietnamPro-Medium',
};

function useFont(style: ComponentProps<typeof NativeText>['style'], text?: unknown) {
  const vietnamese = useContext(VietnameseContext);
  const family = StyleSheet.flatten(style)?.fontFamily;
  const swap = vietnamese || (typeof text === 'string' && MISSING_IN_DM_SANS.test(text));
  return swap && family ? { fontFamily: VIETNAMESE[family] ?? family } : null;
}

export function Text(props: ComponentProps<typeof NativeText>) {
  const font = useFont(props.style, props.children);
  return <NativeText {...props} style={[props.style, font]} />;
}

export function TextInput(props: ComponentProps<typeof NativeTextInput>) {
  const font = useFont(props.style, props.value);
  return <NativeTextInput {...props} style={[props.style, font]} />;
}
