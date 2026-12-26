import React from 'react';
import { trChildren, useLang } from '../lib/i18n';
import { StyleSheet, Text as RNText, TextProps, TextStyle } from 'react-native';

const BODY: Record<string, string> = {
  '400': 'HankenGrotesk_400Regular', '500': 'HankenGrotesk_500Medium',
  '600': 'HankenGrotesk_600SemiBold', '700': 'HankenGrotesk_700Bold', '800': 'HankenGrotesk_800ExtraBold',
};

export function fontFor(size: number, weight?: TextStyle['fontWeight']): string {
  const w = weight === 'bold' ? '700' : String(weight ?? '400');
  if (size >= 40) return 'BricolageGrotesque_800ExtraBold';
  if (size >= 20) return 'BricolageGrotesque_700Bold';
  return BODY[w] ?? BODY['400'];
}

export function Text({ style, children, ...props }: TextProps) {
  useLang();
  const flat = (StyleSheet.flatten(style) ?? {}) as TextStyle;
  const { fontWeight, ...rest } = flat;
  return <RNText {...props} children={trChildren(children)} style={[rest, { fontFamily: fontFor(flat.fontSize ?? 14, fontWeight) }]} />;
}
