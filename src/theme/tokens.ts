import { Platform, TextStyle } from 'react-native';

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 40,
} as const;

export const radius = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  pill: 999,
} as const;

export const fontWeights = {
  regular: '400' as TextStyle['fontWeight'],
  medium: '500' as TextStyle['fontWeight'],
  semibold: '600' as TextStyle['fontWeight'],
  bold: '700' as TextStyle['fontWeight'],
  extrabold: '800' as TextStyle['fontWeight'],
  black: '900' as TextStyle['fontWeight'],
};

const fontFamily = Platform.select({
  ios: 'System',
  android: 'Roboto',
  default: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
});

export const typography = {
  heroMetric: {
    fontFamily,
    fontSize: 52,
    lineHeight: 56,
    fontWeight: '800',
    letterSpacing: -1.8,
    fontVariant: ['tabular-nums'],
  } as TextStyle,
  display: {
    fontFamily,
    fontSize: 32,
    lineHeight: 38,
    fontWeight: '800',
    letterSpacing: -0.9,
  } as TextStyle,
  h1: {
    fontFamily,
    fontSize: 26,
    lineHeight: 32,
    fontWeight: '800',
    letterSpacing: -0.6,
  } as TextStyle,
  h2: {
    fontFamily,
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '700',
    letterSpacing: -0.35,
  } as TextStyle,
  h3: {
    fontFamily,
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '700',
    letterSpacing: -0.2,
  } as TextStyle,
  body: {
    fontFamily,
    fontSize: 15,
    lineHeight: 21,
    fontWeight: '400',
  } as TextStyle,
  bodyMedium: {
    fontFamily,
    fontSize: 15,
    lineHeight: 21,
    fontWeight: '500',
  } as TextStyle,
  bodySemibold: {
    fontFamily,
    fontSize: 15,
    lineHeight: 21,
    fontWeight: '600',
  } as TextStyle,
  subhead: {
    fontFamily,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
  } as TextStyle,
  caption: {
    fontFamily,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
  } as TextStyle,
  label: {
    fontFamily,
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  } as TextStyle,
  metric: {
    fontFamily,
    fontSize: 22,
    lineHeight: 26,
    fontWeight: '800',
    letterSpacing: -0.5,
    fontVariant: ['tabular-nums'],
  } as TextStyle,
  metricSm: {
    fontFamily,
    fontSize: 17,
    lineHeight: 21,
    fontWeight: '700',
    letterSpacing: -0.3,
    fontVariant: ['tabular-nums'],
  } as TextStyle,
};

export const shadowCard = (isDark: boolean) =>
  Platform.select({
    ios: {
      shadowColor: isDark ? '#000000' : '#0F172A',
      shadowOffset: { width: 0, height: isDark ? 10 : 6 },
      shadowOpacity: isDark ? 0.42 : 0.07,
      shadowRadius: isDark ? 20 : 14,
    },
    android: {
      elevation: isDark ? 7 : 3,
    },
    default: {
      boxShadow: isDark
        ? '0 10px 28px rgba(0, 0, 0, 0.44)'
        : '0 6px 20px rgba(15, 23, 42, 0.07)',
    },
  });

export const shadowGlow = (color: string, radiusPx = 16) =>
  Platform.select({
    ios: {
      shadowColor: color,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.36,
      shadowRadius: radiusPx,
    },
    android: {
      elevation: 8,
    },
    default: {
      boxShadow: `0 6px ${radiusPx * 1.4}px ${color}44`,
    },
  });
