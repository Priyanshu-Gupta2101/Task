import { Text as RNText, type TextProps as RNTextProps } from 'react-native';

import { useTheme, type ColorName, type TypographyVariant } from '@/theme';

export type TextProps = RNTextProps & {
  variant?: TypographyVariant;
  color?: ColorName;
  align?: 'auto' | 'left' | 'center' | 'right';
};

/** Themed text. Prefer this over react-native's Text so colours follow light/dark mode. */
export function Text({ variant = 'body', color = 'text', align, style, ...rest }: TextProps) {
  const t = useTheme();
  return (
    <RNText
      style={[t.typography[variant], { color: t.colors[color], textAlign: align }, style]}
      {...rest}
    />
  );
}
