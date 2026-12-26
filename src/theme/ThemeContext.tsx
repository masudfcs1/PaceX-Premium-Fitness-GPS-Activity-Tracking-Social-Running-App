import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { darkPalette, lightPalette, Palette, ThemeMode } from './colors';
import { useAppStore } from '@/store/useAppStore';

interface ThemeContextValue {
  colors: Palette;
  mode: ThemeMode;
  isDark: boolean;
  setPreference: (pref: 'system' | 'dark' | 'light') => void;
  preference: 'system' | 'dark' | 'light';
}

const ThemeContext = createContext<ThemeContextValue>({
  colors: darkPalette,
  mode: 'dark',
  isDark: true,
  setPreference: () => {},
  preference: 'dark',
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const preference = useAppStore((s) => s.settings.theme);
  const updateSettings = useAppStore((s) => s.updateSettings);

  const value = useMemo<ThemeContextValue>(() => {
    const resolved: ThemeMode =
      preference === 'system'
        ? systemScheme === 'light'
          ? 'light'
          : 'dark'
        : preference;
    const isDark = resolved === 'dark';
    return {
      colors: isDark ? darkPalette : lightPalette,
      mode: resolved,
      isDark,
      preference,
      setPreference: (pref) => updateSettings({ theme: pref }),
    };
  }, [preference, systemScheme, updateSettings]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
