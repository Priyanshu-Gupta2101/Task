import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  View,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { useTheme, type ColorName } from '@/theme';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

export type ButtonProps = Omit<PressableProps, 'style' | 'children'> & {
  title: string;
  variant?: Variant;
  size?: 'md' | 'sm';
  icon?: IconName;
  loading?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** Pressable state on web also includes hover. Keyboard focus rings come from lib/web-focus.ts. */
type PressState = { pressed: boolean; hovered?: boolean };

const variants: Record<Variant, { bg: ColorName; fg: ColorName; border?: ColorName }> = {
  primary: { bg: 'primary', fg: 'primaryText' },
  secondary: { bg: 'surface', fg: 'text', border: 'border' },
  ghost: { bg: 'background', fg: 'primary' },
  danger: { bg: 'dangerSoft', fg: 'danger' },
};

export function Button({
  title,
  variant = 'primary',
  size = 'md',
  icon,
  loading = false,
  fullWidth = false,
  disabled,
  style,
  ...rest
}: ButtonProps) {
  const t = useTheme();
  const v = variants[variant];
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!isDisabled, busy: loading }}
      disabled={isDisabled}
      style={(state) => {
        const { pressed, hovered } = state as PressState;
        return [
          styles.base,
          size === 'sm' ? styles.sm : styles.md,
          {
            backgroundColor: variant === 'ghost' ? 'transparent' : t.colors[v.bg],
            borderColor: v.border ? t.colors[v.border] : 'transparent',
            borderRadius: t.radius.md,
            opacity: isDisabled ? 0.55 : pressed ? 0.85 : hovered ? 0.92 : 1,
          },
          fullWidth && styles.fullWidth,
          style,
        ];
      }}
      {...rest}>
      <View style={styles.content}>
        {loading ? (
          <ActivityIndicator size="small" color={t.colors[v.fg]} />
        ) : icon ? (
          <Icon name={icon} size={size === 'sm' ? 16 : 18} color={v.fg} />
        ) : null}
        <Text variant="label" color={v.fg}>
          {title}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  md: { minHeight: 48, paddingHorizontal: 18 },
  sm: { minHeight: 36, paddingHorizontal: 12 },
  fullWidth: { alignSelf: 'stretch' },
  content: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
