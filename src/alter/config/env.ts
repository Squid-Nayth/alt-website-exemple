// ── Configuration Environnement & Constantes Globales ALTER ─────────────────
// Point d'entrée unique pour la configuration backend et les clés de stockage local.

const readEnv = (key: string): string => {
  try {
    return ((import.meta as { env?: Record<string, string | undefined> }).env?.[key] ?? '').trim();
  } catch {
    return '';
  }
};

/** URL racine de l'API REST Backend (ex: http://localhost:8000/api/v1) */
export const API_BASE_URL = readEnv('VITE_API_BASE_URL').replace(/\/+$/, '');

/** Passe automatiquement à true dès que VITE_API_BASE_URL est renseigné dans .env.local */
export const IS_BACKEND_CONNECTED = Boolean(API_BASE_URL);

/** Délai d'expiration par défaut des requêtes HTTP (ms) */
export const API_TIMEOUT_MS = 15_000;

/** Clés localStorage centralisées (évite toute dispersion dans les composants UI) */
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'alter_auth_token',
  AUTH_USER: 'alter_auth_user',
  CURRENT_WORKSPACE_ID: 'alter_current_workspace_id',
  THEME_PREFERENCE: 'alter-theme-preference',
  THEME_EFFECTIVE: 'alter-theme',
  SHORTCUTS: 'alter_custom_shortcuts',
  ACCESSIBILITY: 'alter_accessibility_settings',
  UNINSTALLED_APPS: 'alter_uninstalled_apps',
  INSTALLED_EXTRA_APPS: 'alter_installed_extra_apps',
  DOCK_ITEM_IDS: 'alter_dock_item_ids',
} as const;
