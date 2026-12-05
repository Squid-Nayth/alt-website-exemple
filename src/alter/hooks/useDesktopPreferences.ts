import { useCallback, useEffect, useState } from 'react';
import { STORAGE_KEYS } from '../config/env';
import type { AccessibilitySettings, ShortcutAction } from '../types';

export const DEFAULT_SHORTCUTS: ShortcutAction[] = [
  { id: 'search', label: 'Recherche globale', key: 'k', metaOrCtrl: true },
  { id: 'apps', label: 'Gestion des applications', key: 'a', alt: true },
  { id: 'ai', label: 'Assistant IA', key: 'i', alt: true },
  { id: 'home', label: 'Accueil des applications', key: 'h', alt: true },
  { id: 'notifications', label: 'Notifications', key: 'n', alt: true },
];

export const DEFAULT_ACCESSIBILITY: AccessibilitySettings = {
  textScale: 'normal',
  highContrast: false,
  reduceMotion: false,
  dyslexiaFont: false,
  enhancedFocus: false,
};

export const formatShortcutParts = (s: ShortcutAction): string[] => {
  const parts: string[] = [];
  if (s.metaOrCtrl) parts.push('⌘');
  if (s.alt) parts.push('⌥');
  if (s.shift) parts.push('⇧');
  parts.push(s.key.toUpperCase());
  return parts;
};

export const matchesShortcut = (e: KeyboardEvent, s: ShortcutAction): boolean => {
  if (!!s.metaOrCtrl !== (e.metaKey || e.ctrlKey)) return false;
  if (!!s.alt !== e.altKey) return false;
  if (!!s.shift !== e.shiftKey) return false;
  return e.key.toLowerCase() === s.key.toLowerCase();
};

interface ShortcutActionsCallbacks {
  onToggleSearch: () => void;
  onToggleApps: () => void;
  onToggleAi: () => void;
  onGoHome: () => void;
  onToggleNotifications: () => void;
}

export function useDesktopPreferences(callbacks: ShortcutActionsCallbacks) {
  const [shortcuts, setShortcuts] = useState<ShortcutAction[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SHORTCUTS);
      const parsed = saved ? JSON.parse(saved) : null;
      return Array.isArray(parsed) && parsed.length === DEFAULT_SHORTCUTS.length ? parsed : DEFAULT_SHORTCUTS;
    } catch {
      return DEFAULT_SHORTCUTS;
    }
  });

  const [accessibility, setAccessibility] = useState<AccessibilitySettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ACCESSIBILITY);
      const parsed = saved ? JSON.parse(saved) : null;
      return parsed && typeof parsed === 'object' ? { ...DEFAULT_ACCESSIBILITY, ...parsed } : DEFAULT_ACCESSIBILITY;
    } catch {
      return DEFAULT_ACCESSIBILITY;
    }
  });

  const updateShortcut = useCallback((id: ShortcutAction['id'], updated: Partial<ShortcutAction>) => {
    setShortcuts((prev) => {
      const next = prev.map((s) => (s.id === id ? { ...s, ...updated } : s));
      try {
        localStorage.setItem(STORAGE_KEYS.SHORTCUTS, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const resetShortcuts = useCallback(() => {
    setShortcuts(DEFAULT_SHORTCUTS);
    try {
      localStorage.removeItem(STORAGE_KEYS.SHORTCUTS);
    } catch {}
  }, []);

  const updateAccessibility = useCallback((updated: Partial<AccessibilitySettings>) => {
    setAccessibility((prev) => {
      const next = { ...prev, ...updated };
      try {
        localStorage.setItem(STORAGE_KEYS.ACCESSIBILITY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const resetAccessibility = useCallback(() => {
    setAccessibility(DEFAULT_ACCESSIBILITY);
    try {
      localStorage.removeItem(STORAGE_KEYS.ACCESSIBILITY);
    } catch {}
  }, []);

  useEffect(() => {
    const scaleMap = { normal: '100%', large: '112%', xlarge: '124%' };
    document.documentElement.style.fontSize = scaleMap[accessibility.textScale];

    let styleEl = document.getElementById('alter-a11y-dynamic-styles') as HTMLStyleElement | null;
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'alter-a11y-dynamic-styles';
      document.head.appendChild(styleEl);
    }

    const rules: string[] = [];
    if (accessibility.reduceMotion) {
      rules.push('*, *::before, *::after { animation-duration: 0.001ms !important; transition-duration: 0.001ms !important; }');
    }
    if (accessibility.dyslexiaFont) {
      rules.push("body, button, input, select, span, p, h1, h2, h3 { font-family: 'Atkinson Hyperlegible', Verdana, Arial, sans-serif !important; letter-spacing: 0.03em !important; line-height: 1.5 !important; }");
    }
    if (accessibility.highContrast) {
      rules.push('button, input, [role="dialog"] { border-color: currentColor !important; }');
    }
    if (accessibility.enhancedFocus) {
      rules.push('*:focus-visible { outline: 3px solid #FF6B00 !important; outline-offset: 2px !important; }');
    }
    styleEl.textContent = rules.join('\n');

    return () => {
      document.documentElement.style.fontSize = '';
    };
  }, [accessibility]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);

      const searchSc = shortcuts.find((s) => s.id === 'search');
      if (searchSc && matchesShortcut(e, searchSc)) {
        e.preventDefault();
        callbacks.onToggleSearch();
        return;
      }

      if (isTyping) return;

      const appsSc = shortcuts.find((s) => s.id === 'apps');
      if (appsSc && matchesShortcut(e, appsSc)) {
        e.preventDefault();
        callbacks.onToggleApps();
        return;
      }

      const aiSc = shortcuts.find((s) => s.id === 'ai');
      if (aiSc && matchesShortcut(e, aiSc)) {
        e.preventDefault();
        callbacks.onToggleAi();
        return;
      }

      const homeSc = shortcuts.find((s) => s.id === 'home');
      if (homeSc && matchesShortcut(e, homeSc)) {
        e.preventDefault();
        callbacks.onGoHome();
        return;
      }

      const notifSc = shortcuts.find((s) => s.id === 'notifications');
      if (notifSc && matchesShortcut(e, notifSc)) {
        e.preventDefault();
        callbacks.onToggleNotifications();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [callbacks, shortcuts]);

  return {
    shortcuts,
    accessibility,
    updateShortcut,
    resetShortcuts,
    updateAccessibility,
    resetAccessibility,
  };
}
