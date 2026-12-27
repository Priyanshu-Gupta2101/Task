import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

type Props = {
  title: string;
  subtitle?: string;
  icon?: IconName;
  /** Extra row under the subtitle (e.g. badges, timestamps). */
  meta?: ReactNode;
  /** Rendered on the right, before the chevron (e.g. a value). */
  trailing?: ReactNode;
  subtitleLines?: number;
  onPress?: () => void;
  /** Show a chevron. Defaults to true when pressable. */
  chevron?: boolean;
  destructive?: boolean;
  accessibilityHint?: string;
};

/** A single row for lists and settings groups. */
export function ListItem({
  title,
  subtitle,
  icon,
  meta,
  trailing,
  subtitleLines = 2,
  onPress,
  chevron = !!onPress,
  destructive = false,
  accessibilityHint,
}: Props) {
  const t = useTheme();
  const content = (
    <>
      {icon ? (
        <View
          style={[
            styles.iconWrap,
            {
              backgroundColor: destructive ? t.colors.dangerSoft : t.colors.primarySoft,
              borderRadius: t.radius.sm,
            },
          ]}>
          <Icon name={icon} size={18} color={destructive ? 'danger' : 'primary'} />
        </View>
      ) : null}
      <View style={styles.text}>
        <Text variant="subheading" color={destructive ? 'danger' : 'text'} numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text variant="caption" color="textMuted" numberOfLines={subtitleLines}>
            {subtitle}
          </Text>
        ) : null}
        {meta ? <View style={styles.meta}>{meta}</View> : null}
      </View>
      {trailing}
      {chevron ? <Icon name="chevron-forward" size={18} color="textMuted" /> : null}
    </>
  );

  const rowStyle = [styles.row, { paddingHorizontal: t.spacing.lg, gap: t.spacing.md }];

  if (!onPress) return <View style={rowStyle}>{content}</View>;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint={accessibilityHint}
      onPress={onPress}
      style={({ pressed }) => [rowStyle, pressed && { backgroundColor: t.colors.surfaceMuted }]}>
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 60, paddingVertical: 10 },
  iconWrap: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, gap: 2 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
});
