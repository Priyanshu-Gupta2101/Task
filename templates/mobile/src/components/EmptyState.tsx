import { StyleSheet, View } from 'react-native';

import { useTheme, type ColorName } from '@/theme';
import { Button } from './Button';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

type Props = {
  icon?: IconName;
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
  tone?: 'neutral' | 'danger';
};

/** Centered placeholder for empty lists, errors and "not found" screens. */
export function EmptyState({
  icon = 'file-tray-outline',
  title,
  message,
  actionLabel,
  onAction,
  tone = 'neutral',
}: Props) {
  const t = useTheme();
  const bg: ColorName = tone === 'danger' ? 'dangerSoft' : 'primarySoft';
  const fg: ColorName = tone === 'danger' ? 'danger' : 'primary';

  return (
    <View style={[styles.root, { gap: t.spacing.md, padding: t.spacing.xl }]}>
      <View style={[styles.icon, { backgroundColor: t.colors[bg] }]}>
        <Icon name={icon} size={28} color={fg} />
      </View>
      <Text variant="heading" align="center" accessibilityRole="header">
        {title}
      </Text>
      {message ? (
        <Text color="textMuted" align="center" style={styles.message}>
          {message}
        </Text>
      ) : null}
      {actionLabel && onAction ? (
        <Button title={actionLabel} variant="secondary" onPress={onAction} style={styles.action} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  icon: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  message: { maxWidth: 320 },
  action: { marginTop: 8 },
});
