// ── Catalogue Centralisé des Routes REST Attendues par ALTER ────────────────
// Si votre backend utilise des préfixes différents, modifiez uniquement ce fichier.

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    ME: '/auth/me',
    UPDATE_STATUS: '/auth/me/status',
    LOGOUT: '/auth/logout',
  },
  WORKSPACES: {
    LIST: '/workspaces',
    CREATE: '/workspaces',
    UPDATE: (workspaceId: string) => `/workspaces/${encodeURIComponent(workspaceId)}`,
    REMOVE: (workspaceId: string) => `/workspaces/${encodeURIComponent(workspaceId)}`,
    INVITE_MEMBER: (workspaceId: string) => `/workspaces/${encodeURIComponent(workspaceId)}/members`,
    REMOVE_MEMBER: (workspaceId: string, memberId: string) =>
      `/workspaces/${encodeURIComponent(workspaceId)}/members/${encodeURIComponent(memberId)}`,
  },
  APPS: {
    CATALOG: '/apps/catalog',
    WORKSPACE_STATE: (workspaceId: string) => `/workspaces/${encodeURIComponent(workspaceId)}/apps/state`,
    INSTALL: (workspaceId: string, appId: string) =>
      `/workspaces/${encodeURIComponent(workspaceId)}/apps/${encodeURIComponent(appId)}/install`,
    UNINSTALL: (workspaceId: string, appId: string) =>
      `/workspaces/${encodeURIComponent(workspaceId)}/apps/${encodeURIComponent(appId)}`,
    SAVE_DOCK: (workspaceId: string) => `/workspaces/${encodeURIComponent(workspaceId)}/preferences/dock`,
  },
  NOTIFICATIONS: {
    LIST: '/notifications',
    MARK_READ: (notificationId: string) => `/notifications/${encodeURIComponent(notificationId)}/read`,
    MARK_ALL_READ: '/notifications/read-all',
  },
  CRM: {
    TEAMSPACES: '/crm/teamspaces',
    DASHBOARD: (variant: 'classic' | 'monthly') => `/crm/dashboard?variant=${variant}`,
  },
  AI: {
    CHAT: '/ai/chat',
  },
} as const;
