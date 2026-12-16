/**
 * ThemeContext - Live Light / Dark / System Theme Switching
 */
import React, { createContext, useContext, useState, useEffect } from 'react';
import { useColorScheme, Platform } from 'react-native';
import { colors, ColorTheme, ThemeMode } from './colors';

interface ThemeContextValue {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  isDark: boolean;
  theme: ColorTheme;
}

const STORAGE_KEY = 'peel_theme_mode_v1';

const ThemeContext = createContext<ThemeContextValue>({
  mode: 'system',
  setMode: () => {},
  isDark: false,
  theme: colors.light,
});

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const systemScheme = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>('system');

  useEffect(() => {
    try {
      if (typeof globalThis !== 'undefined' && 'localStorage' in globalThis) {
        const saved = (globalThis as any).localStorage.getItem(STORAGE_KEY);
        if (saved === 'light' || saved === 'dark' || saved === 'system') {
          setModeState(saved);
        }
      }
    } catch {
      // ignore
    }
  }, []);

  // Load Bricolage Grotesque + Figtree on web with zero-flicker fallback
  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const id = 'peel-google-fonts';
      if (!document.getElementById(id)) {
        const link = document.createElement('link');
        link.id = id;
        link.rel = 'stylesheet';
        link.href =
          'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700&family=Figtree:wght@400;500;600;700&display=swap';
        document.head.appendChild(link);
      }
    }
  }, []);

  const setMode = (next: ThemeMode) => {
    setModeState(next);
    try {
      if (typeof globalThis !== 'undefined' && 'localStorage' in globalThis) {
        (globalThis as any).localStorage.setItem(STORAGE_KEY, next);
      }
    } catch {
      // ignore
    }
  };

  const isDark = mode === 'dark' || (mode === 'system' && systemScheme === 'dark');
  const theme = isDark ? colors.dark : colors.light;

  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.body.style.backgroundColor = theme.liner;
      document.body.style.margin = '0';
      document.body.style.padding = '0';
      (document.body.style as any).webkitFontSmoothing = 'antialiased';
    }
  }, [theme.liner]);

  return (
    <ThemeContext.Provider value={{ mode, setMode, isDark, theme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export function useTheme() {
  return useContext(ThemeContext);
}
