import { useId, useState, type Ref } from 'react';
import {
  StyleSheet,
  TextInput,
  View,
  type TextInputInstance,
  type TextInputProps,
} from 'react-native';

import { useTheme } from '@/theme';
import { Text } from './Text';

export type TextFieldProps = TextInputProps & {
  label: string;
  error?: string;
  hint?: string;
  ref?: Ref<TextInputInstance>;
};

/** Labelled text input with error + hint text. Works with react-hook-form's <Controller>. */
export function TextField({
  label,
  error,
  hint,
  style,
  onFocus,
  onBlur,
  ref,
  ...rest
}: TextFieldProps) {
  const t = useTheme();
  const id = useId();
  const [focused, setFocused] = useState(false);
  const borderColor = error ? t.colors.danger : focused ? t.colors.primary : t.colors.border;

  return (
    <View style={styles.wrapper}>
      <Text variant="label" nativeID={`${id}-label`}>
        {label}
      </Text>
      <TextInput
        ref={ref}
        accessibilityLabel={label}
        accessibilityLabelledBy={`${id}-label`}
        aria-invalid={!!error}
        placeholderTextColor={t.colors.textMuted}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        style={[
          styles.input,
          t.typography.body,
          {
            color: t.colors.text,
            backgroundColor: t.colors.surface,
            borderColor,
            borderRadius: t.radius.md,
            borderWidth: focused || error ? 2 : 1,
          },
          rest.multiline && styles.multiline,
          // Remove the browser's default outline; the border above is the focus indicator.
          { outlineStyle: 'none' } as object,
          style,
        ]}
        {...rest}
      />
      {error ? (
        <Text variant="caption" color="danger" accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : hint ? (
        <Text variant="caption" color="textMuted">
          {hint}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: 6 },
  input: { minHeight: 48, paddingHorizontal: 14, paddingVertical: 12 },
  multiline: { minHeight: 110, textAlignVertical: 'top' },
});
