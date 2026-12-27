import { StyleSheet, View } from 'react-native';

import { useTheme, type ColorName } from '@/theme';
import { Card } from './Card';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

type Props = {
  label: string;
  value: number | string | undefined;
  icon: IconName;
  tone?: Extract<ColorName, 'primary' | 'success' | 'warning' | 'danger'>;
};

export function StatCard({ label, value, icon, tone = 'primary' }: Props) {
  const t = useTheme();
  const soft = `${tone}Soft` as ColorName;
  return (
    <Card style={styles.card} accessible accessibilityLabel={`${label}: ${value ?? 'loading'}`}>
      <View style={[styles.icon, { backgroundColor: t.colors[soft], borderRadius: t.radius.sm }]}>
        <Icon name={icon} size={18} color={tone} />
      </View>
      <Text variant="title">{value ?? '–'}</Text>
      <Text variant="caption" color="textMuted">
        {label}
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, minWidth: 140, gap: 6 },
  icon: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
});
