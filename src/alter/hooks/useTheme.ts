import { useCallback, useEffect, useState } from 'react';
import { STORAGE_KEYS } from '../config/env';
import type { ThemeMode, ThemePreference, ViewState } from '../types';

export function useTheme(viewState: ViewState) {
  const [themePreference, setThemePreference] = useState<ThemePreference>(() => {
    try {
      return (localStorage.getItem(STORAGE_KEYS.THEME_PREFERENCE) as ThemePreference) || 'system';
    } catch {
      return 'system';
    }
  });

  const [systemIsDark, setSystemIsDark] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemIsDark(e.matches);
    media.addEventListener('change', handler);
    return () => media.removeEventListener('change', handler);
  }, []);

  const systemTheme: ThemeMode = systemIsDark ? 'dark' : 'light';
  const userTheme: ThemeMode = themePreference === 'system' ? systemTheme : themePreference;
  // L'écran d'authentification suit toujours le thème système avant connexion
  const theme: ThemeMode = viewState === 'auth' ? systemTheme : userTheme;

  const setPreference = useCallback((newPref: ThemePreference) => {
    setThemePreference(newPref);
    try {
      localStorage.setItem(STORAGE_KEYS.THEME_PREFERENCE, newPref);
    } catch {}
  }, []);

  const toggleTheme = useCallback(() => {
    setPreference(theme === 'dark' ? 'light' : 'dark');
  }, [setPreference, theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.THEME_EFFECTIVE, userTheme);
    } catch {}

    const isDarkTheme = theme === 'dark';
    const root = document.documentElement;
    root.classList.toggle('dark', isDarkTheme);
    root.classList.toggle('light', !isDarkTheme);
    const bgHex = isDarkTheme ? '#090a10' : '#f2f4f8';
    root.style.backgroundColor = bgHex;
    document.body.style.backgroundColor = bgHex;
  }, [theme, userTheme]);

  return {
    theme,
    userTheme,
    themePreference,
    setThemePreference: setPreference,
    toggleTheme,
  };
}
