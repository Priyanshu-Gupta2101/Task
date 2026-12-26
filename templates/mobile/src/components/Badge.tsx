import { View } from 'react-native';

import { useTheme, type ColorName } from '@/theme';
import { Text } from './Text';

export type BadgeTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger';

const tones: Record<BadgeTone, { bg: ColorName; fg: ColorName }> = {
  neutral: { bg: 'surfaceMuted', fg: 'textMuted' },
  primary: { bg: 'primarySoft', fg: 'primary' },
  success: { bg: 'successSoft', fg: 'success' },
  warning: { bg: 'warningSoft', fg: 'warning' },
  danger: { bg: 'dangerSoft', fg: 'danger' },
};

export function Badge({ label, tone = 'neutral' }: { label: string; tone?: BadgeTone }) {
  const t = useTheme();
  const c = tones[tone];
  return (
    <View
      style={{
        backgroundColor: t.colors[c.bg],
        borderRadius: t.radius.pill,
        paddingHorizontal: 10,
        paddingVertical: 3,
        alignSelf: 'flex-start',
      }}>
      <Text variant="caption" color={c.fg}>
        {label}
      </Text>
    </View>
  );
}
