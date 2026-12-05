// ── Types Communs : Thème, Navigation, Préférences, Notifications & IA ─────

export type ThemeMode = 'light' | 'dark';
export type ThemePreference = 'light' | 'dark' | 'system';

export type AuthMode = 'signin' | 'signup';
export type ViewState = 'auth' | 'workspace' | 'app';

export interface ShortcutAction {
  id: 'search' | 'apps' | 'ai' | 'home' | 'notifications';
  label: string;
  key: string;
  metaOrCtrl?: boolean;
  alt?: boolean;
  shift?: boolean;
}

export interface AccessibilitySettings {
  textScale: 'normal' | 'large' | 'xlarge';
  highContrast: boolean;
  reduceMotion: boolean;
  dyslexiaFont: boolean;
  enhancedFocus: boolean;
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  time: string;
  read: boolean;
}

export interface AiChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  isStreaming?: boolean;
}
