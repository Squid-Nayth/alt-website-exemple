import { IS_BACKEND_CONNECTED, STORAGE_KEYS } from '../config/env';
import { DEFAULT_DOCK_ITEM_IDS, STORE_APPLICATIONS } from '../mocks/appsCatalog.mock';
import type { StoreAppItem, UserAppsState } from '../types';
import { apiRequest } from './client';
import { API_ENDPOINTS } from './endpoints';

const readStorageArray = (key: string, fallback: string[]): string[] => {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : null;
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
};

const writeStorageArray = (key: string, value: string[]): void => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
};

/**
 * Service Catalogue d'applications & préférences du Dock par Workspace.
 */
export const appsService = {
  /** GET /apps/catalog (scopé X-Alter-Workspace) → StoreAppItem[] */
  async listCatalog(workspaceId?: string): Promise<StoreAppItem[]> {
    if (IS_BACKEND_CONNECTED && workspaceId) {
      return apiRequest<StoreAppItem[]>(API_ENDPOINTS.APPS.CATALOG, { workspaceId });
    }
    return STORE_APPLICATIONS;
  },

  /** Lecture synchrone immédiate du cache local pour éviter tout flash au montage */
  getLocalAppsState(): UserAppsState {
    return {
      uninstalledAppIds: readStorageArray(STORAGE_KEYS.UNINSTALLED_APPS, []),
      installedExtraAppIds: readStorageArray(STORAGE_KEYS.INSTALLED_EXTRA_APPS, []),
      dockItemIds: readStorageArray(STORAGE_KEYS.DOCK_ITEM_IDS, DEFAULT_DOCK_ITEM_IDS),
    };
  },

  /** GET /workspaces/:wsId/apps/state → UserAppsState */
  async getWorkspaceAppsState(workspaceId: string): Promise<UserAppsState> {
    if (IS_BACKEND_CONNECTED && workspaceId) {
      const state = await apiRequest<UserAppsState>(API_ENDPOINTS.APPS.WORKSPACE_STATE(workspaceId), {
        workspaceId,
      });
      writeStorageArray(STORAGE_KEYS.UNINSTALLED_APPS, state.uninstalledAppIds);
      writeStorageArray(STORAGE_KEYS.INSTALLED_EXTRA_APPS, state.installedExtraAppIds);
      writeStorageArray(STORAGE_KEYS.DOCK_ITEM_IDS, state.dockItemIds);
      return state;
    }
    return appsService.getLocalAppsState();
  },

  /** POST /workspaces/:wsId/apps/:appId/install → 200 / 204 */
  async installApp(workspaceId: string, appId: string): Promise<void> {
    if (IS_BACKEND_CONNECTED) {
      await apiRequest<void>(API_ENDPOINTS.APPS.INSTALL(workspaceId, appId), {
        method: 'POST',
        workspaceId,
      });
    } else {
      await new Promise((resolve) => setTimeout(resolve, 260));
    }
  },

  /** DELETE /workspaces/:wsId/apps/:appId → 204 */
  async uninstallApp(workspaceId: string, appId: string): Promise<void> {
    if (IS_BACKEND_CONNECTED) {
      await apiRequest<void>(API_ENDPOINTS.APPS.UNINSTALL(workspaceId, appId), {
        method: 'DELETE',
        workspaceId,
      });
    } else {
      await new Promise((resolve) => setTimeout(resolve, 260));
    }
  },

  /** Persiste les listes locales d'applications installées / désinstallées */
  saveLocalInstallState(uninstalledAppIds: string[], installedExtraAppIds: string[]): void {
    writeStorageArray(STORAGE_KEYS.UNINSTALLED_APPS, uninstalledAppIds);
    writeStorageArray(STORAGE_KEYS.INSTALLED_EXTRA_APPS, installedExtraAppIds);
  },

  /** PUT /workspaces/:wsId/preferences/dock → 200 / 204 */
  async saveDockOrder(workspaceId: string, dockItemIds: string[]): Promise<void> {
    writeStorageArray(STORAGE_KEYS.DOCK_ITEM_IDS, dockItemIds);
    if (IS_BACKEND_CONNECTED) {
      await apiRequest<void>(API_ENDPOINTS.APPS.SAVE_DOCK(workspaceId), {
        method: 'PUT',
        body: { dockItemIds },
        workspaceId,
      });
    }
  },
};
