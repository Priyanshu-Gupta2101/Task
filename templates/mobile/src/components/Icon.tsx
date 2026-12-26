import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';

import { useTheme, type ColorName } from '@/theme';

export type IconName = ComponentProps<typeof Ionicons>['name'];

type Props = { name: IconName; size?: number; color?: ColorName };

/** Thin wrapper so the whole app uses one icon set. Browse names at https://icons.expo.fyi */
export function Icon({ name, size = 20, color = 'text' }: Props) {
  const t = useTheme();
  return <Ionicons name={name} size={size} color={t.colors[color]} accessible={false} />;
}
