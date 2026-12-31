export type ThemeMode = 'dark' | 'light';

export interface Palette {
  mode: ThemeMode;
  bg: string;
  bgElevated: string;
  surface: string;
  surfaceMuted: string;
  surfaceHighlight: string;
  border: string;
  borderStrong: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  textInverse: string;
  primary: string;
  primarySoft: string;
  primaryPressed: string;
  accent: string;
  accentSoft: string;
  success: string;
  successSoft: string;
  warning: string;
  warningSoft: string;
  danger: string;
  dangerSoft: string;
  info: string;
  infoSoft: string;
  tabBarBg: string;
  tabBarBorder: string;
  overlay: string;
  shadow: string;
  chartGrid: string;
  mapBase: string;
  mapRoad: string;
  mapRoadMinor: string;
  mapPark: string;
  mapWater: string;
  mapContour: string;
  mapLabel: string;
}

export const darkPalette: Palette = {
  mode: 'dark',
  bg: '#07080B',
  bgElevated: '#0E1016',
  surface: '#131620',
  surfaceMuted: '#1A1E2B',
  surfaceHighlight: '#23293A',
  border: 'rgba(255, 255, 255, 0.08)',
  borderStrong: 'rgba(255, 255, 255, 0.16)',
  text: '#F7F8FA',
  textSecondary: '#A1ACBE',
  textMuted: '#68748B',
  textInverse: '#07080B',
  primary: '#FF5A1F',
  primarySoft: 'rgba(255, 90, 31, 0.16)',
  primaryPressed: '#E64912',
  accent: '#B6F500',
  accentSoft: 'rgba(182, 245, 0, 0.15)',
  success: '#22C55E',
  successSoft: 'rgba(34, 197, 94, 0.15)',
  warning: '#F59E0B',
  warningSoft: 'rgba(245, 158, 11, 0.15)',
  danger: '#EF4444',
  dangerSoft: 'rgba(239, 68, 68, 0.15)',
  info: '#38BDF8',
  infoSoft: 'rgba(56, 189, 248, 0.15)',
  tabBarBg: 'rgba(14, 16, 22, 0.94)',
  tabBarBorder: 'rgba(255, 255, 255, 0.11)',
  overlay: 'rgba(5, 6, 8, 0.76)',
  shadow: '#000000',
  chartGrid: 'rgba(255, 255, 255, 0.07)',
  mapBase: '#0C1016',
  mapRoad: '#252E3C',
  mapRoadMinor: '#18202B',
  mapPark: '#12211B',
  mapWater: '#0D1E30',
  mapContour: '#1E2733',
  mapLabel: '#6B7A90',
};

export const lightPalette: Palette = {
  mode: 'light',
  bg: '#F2F4F8',
  bgElevated: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceMuted: '#EBEEF4',
  surfaceHighlight: '#E0E5EE',
  border: 'rgba(15, 23, 42, 0.07)',
  borderStrong: 'rgba(15, 23, 42, 0.15)',
  text: '#0C1118',
  textSecondary: '#4B5568',
  textMuted: '#7D889C',
  textInverse: '#FFFFFF',
  primary: '#EA4D15',
  primarySoft: 'rgba(234, 77, 21, 0.12)',
  primaryPressed: '#CC3E0B',
  accent: '#6BA300',
  accentSoft: 'rgba(107, 163, 0, 0.12)',
  success: '#16A34A',
  successSoft: 'rgba(22, 163, 74, 0.12)',
  warning: '#D97706',
  warningSoft: 'rgba(217, 119, 6, 0.12)',
  danger: '#DC2626',
  dangerSoft: 'rgba(220, 38, 38, 0.12)',
  info: '#0284C7',
  infoSoft: 'rgba(2, 132, 199, 0.12)',
  tabBarBg: 'rgba(255, 255, 255, 0.94)',
  tabBarBorder: 'rgba(15, 23, 42, 0.09)',
  overlay: 'rgba(13, 17, 23, 0.48)',
  shadow: '#1D2939',
  chartGrid: 'rgba(15, 23, 42, 0.08)',
  mapBase: '#EAEFF2',
  mapRoad: '#FFFFFF',
  mapRoadMinor: '#F4F7F9',
  mapPark: '#DCEEE0',
  mapWater: '#CBE4F7',
  mapContour: '#D5DEE6',
  mapLabel: '#607085',
};

export const sportColors: Record<string, string> = {
  run: '#FF5A1F',
  trail_run: '#F97316',
  indoor_run: '#FB7185',
  walk: '#22C55E',
  cycle: '#38BDF8',
  mtb: '#0EA5E9',
  hike: '#A3E635',
  swim: '#06B6D4',
  gym: '#A855F7',
  other: '#94A3B8',
};
