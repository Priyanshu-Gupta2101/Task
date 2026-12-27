/**
 * Design tokens -- the single file to edit when rebranding the UI.
 * Colours are split into light/dark palettes with identical keys.
 */

const brand = {
  primary: '#5b5bd6',
  primaryDark: '#8e8cf5',
};

export const palettes = {
  light: {
    background: '#f7f7fb',
    surface: '#ffffff',
    surfaceMuted: '#efeff6',
    border: '#e2e2ec',
    text: '#17171f',
    textMuted: '#5c5c70',
    primary: brand.primary,
    primaryText: '#ffffff',
    primarySoft: '#ebebfc',
    success: '#1f8a4c',
    successSoft: '#e3f5ea',
    warning: '#a15c00',
    warningSoft: '#fdf0dc',
    danger: '#c62f3b',
    dangerSoft: '#fde8ea',
    overlay: 'rgba(15, 15, 23, 0.4)',
  },
  dark: {
    background: '#0f0f17',
    surface: '#191924',
    surfaceMuted: '#232331',
    border: '#2e2e3e',
    text: '#f2f2f7',
    textMuted: '#a3a3b8',
    primary: brand.primaryDark,
    primaryText: '#0f0f17',
    primarySoft: '#26264a',
    success: '#4cc98a',
    successSoft: '#163024',
    warning: '#f0b453',
    warningSoft: '#33270f',
    danger: '#ff7a84',
    dangerSoft: '#3a1a1e',
    overlay: 'rgba(0, 0, 0, 0.6)',
  },
} as const;

export type ColorName = keyof (typeof palettes)['light'];
export type Colors = Record<ColorName, string>;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
} as const;

export const typography = {
  title: { fontSize: 28, lineHeight: 34, fontWeight: '700' },
  heading: { fontSize: 20, lineHeight: 26, fontWeight: '700' },
  subheading: { fontSize: 16, lineHeight: 22, fontWeight: '600' },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '500' },
  label: { fontSize: 14, lineHeight: 20, fontWeight: '600' },
} as const;

export type TypographyVariant = keyof typeof typography;
