import { Platform } from 'react-native';

export const COLORS = {
  gradientTop: '#FFD98A',
  gradientMid: '#E8871E',
  gradientBottom: '#5A1A0C',
  accent: '#E8871E',
  highlight: '#F5C76B',
  secondaryText: '#5A1A0C',
  bodyText: '#2A1606',
  cardCream: '#FFF6E6',
  cardBorder: 'rgba(90, 26, 12, 0.16)',
  dividerDashed: 'rgba(90, 26, 12, 0.28)',
  mutedText: 'rgba(42, 22, 6, 0.68)',
  white: '#FFFFFF',
  overlayDark: 'rgba(42, 22, 6, 0.55)',
  success: '#2E6F40',
  errorBg: 'rgba(255, 246, 230, 0.94)',
} as const;

export const GRADIENT_COLORS = [
  COLORS.gradientTop,
  COLORS.gradientMid,
  COLORS.gradientBottom,
] as const;

export const GRADIENT_LOCATIONS = [0, 0.45, 1] as const;

export const FONTS = {
  heading: Platform.select({
    ios: 'Georgia',
    android: 'serif',
    default: 'Georgia, serif',
  }),
  devanagari: 'NotoSerifDevanagari_400Regular',
  devanagariBold: 'NotoSerifDevanagari_600SemiBold',
  devanagariFallback: Platform.select({
    ios: 'Kohinoor Devanagari',
    android: 'serif',
    default: 'serif',
  }),
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  minTouchTarget: 44,
} as const;

export const RADII = {
  sm: 8,
  md: 14,
  lg: 20,
  pill: 999,
} as const;
