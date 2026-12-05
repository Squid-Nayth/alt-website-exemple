import { useCallback, useEffect, useMemo, useState } from 'react';
import { appsService } from '../api/apps.service';
import { ALTER_ASSETS } from '../assets/assetRegistry';
import {
  APP_REGISTRY,
  DEFAULT_DOCK_ITEM_IDS,
  PHASE_ZERO_DESKTOP_APPS,
  STORE_APPLICATIONS,
} from '../mocks/appsCatalog.mock';
import type { DesktopAppItem, DockItem, StoreAppItem } from '../types';

export function useDesktopApps(workspaceId: string, onToast: (message: string, duration?: number) => void) {
  const initialState = useMemo(() => appsService.getLocalAppsState(), []);

  const [catalog, setCatalog] = useState<StoreAppItem[]>(STORE_APPLICATIONS);
  const [uninstalledAppIds, setUninstalledAppIds] = useState<string[]>(initialState.uninstalledAppIds);
  const [installedExtraAppIds, setInstalledExtraAppIds] = useState<string[]>(initialState.installedExtraAppIds);
  const [dockItemIds, setDockItemIds] = useState<string[]>(initialState.dockItemIds);

  useEffect(() => {
    let active = true;
    appsService
      .listCatalog(workspaceId)
      .then((items) => {
        if (active) setCatalog(items);
      })
      .catch(() => {});

    appsService
      .getWorkspaceAppsState(workspaceId)
      .then((state) => {
        if (!active) return;
        setUninstalledAppIds(state.uninstalledAppIds);
        setInstalledExtraAppIds(state.installedExtraAppIds);
        setDockItemIds(state.dockItemIds);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [workspaceId]);

  const catalogMap = useMemo(() => {
    const map = new Map<string, StoreAppItem>();
    for (const item of catalog) map.set(item.id, item);
    return map;
  }, [catalog]);

  const getAppName = useCallback(
    (appId: string): string => APP_REGISTRY[appId]?.name ?? catalogMap.get(appId)?.name ?? appId,
    [catalogMap]
  );

  const visibleDesktopApps = useMemo<DesktopAppItem[]>(() => {
    const base = PHASE_ZERO_DESKTOP_APPS.filter((a) => !uninstalledAppIds.includes(a.id));
    const extras = installedExtraAppIds
      .filter((id) => !PHASE_ZERO_DESKTOP_APPS.some((a) => a.id === id))
      .map((id) => {
        const s = catalogMap.get(id);
        return {
          id,
          name: s ? s.name : id,
          iconSrc: s ? s.iconSrc : ALTER_ASSETS.icons.apps,
          gradient: s ? s.bannerGradient : 'linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%)',
          glow: s ? `${s.accentColor}55` : 'rgba(59, 130, 246, 0.35)',
        };
      });
    return [...base, ...extras];
  }, [catalogMap, installedExtraAppIds, uninstalledAppIds]);

  const dockItems = useMemo<DockItem[]>(() => {
    const fallbackIds = dockItemIds.length ? dockItemIds : DEFAULT_DOCK_ITEM_IDS;
    return fallbackIds
      .filter((id) => !uninstalledAppIds.includes(id))
      .map((id) => {
        const reg = APP_REGISTRY[id];
        const storeItem = catalogMap.get(id);
        return {
          id,
          name: reg ? reg.name : storeItem ? storeItem.name : id,
          iconSrc: reg ? reg.iconSrc : storeItem ? storeItem.iconSrc : ALTER_ASSETS.icons.apps,
        };
      });
  }, [catalogMap, dockItemIds, uninstalledAppIds]);

  const toggleDockPin = useCallback(
    (appId: string) => {
      const appName = getAppName(appId);
      setDockItemIds((prev) => {
        const isPinned = prev.includes(appId);
        const next = isPinned ? prev.filter((id) => id !== appId) : [...prev, appId];
        appsService.saveDockOrder(workspaceId, next).catch(() => {});
        onToast(
          isPinned ? `"${appName}" retiré de la barre inférieure` : `"${appName}" épinglé à la barre inférieure`,
          2200
        );
        return next;
      });
    },
    [getAppName, onToast, workspaceId]
  );

  const removeFromDock = useCallback(
    (appId: string) => {
      const appName = getAppName(appId);
      setDockItemIds((prev) => {
        const next = prev.filter((id) => id !== appId);
        appsService.saveDockOrder(workspaceId, next).catch(() => {});
        onToast(`"${appName}" retiré de la barre inférieure`, 2200);
        return next;
      });
    },
    [getAppName, onToast, workspaceId]
  );

  const reorderDockItems = useCallback(
    (fromIndex: number, toIndex: number) => {
      setDockItemIds((prev) => {
        const copy = [...prev];
        const [moved] = copy.splice(fromIndex, 1);
        if (!moved) return prev;
        copy.splice(toIndex, 0, moved);
        appsService.saveDockOrder(workspaceId, copy).catch(() => {});
        return copy;
      });
    },
    [workspaceId]
  );

  const installApp = useCallback(
    async (appId: string): Promise<void> => {
      await appsService.installApp(workspaceId, appId);
      const nextUninstalled = uninstalledAppIds.filter((id) => id !== appId);
      const nextExtras =
        !APP_REGISTRY[appId] && !installedExtraAppIds.includes(appId)
          ? [...installedExtraAppIds, appId]
          : installedExtraAppIds;

      setUninstalledAppIds(nextUninstalled);
      setInstalledExtraAppIds(nextExtras);
      appsService.saveLocalInstallState(nextUninstalled, nextExtras);
      onToast(`Application métier "${getAppName(appId)}" installée avec succès`);
    },
    [getAppName, installedExtraAppIds, onToast, uninstalledAppIds, workspaceId]
  );

  const uninstallApp = useCallback(
    async (appId: string): Promise<boolean> => {
      const reg = APP_REGISTRY[appId];
      const storeItem = catalogMap.get(appId);
      const isMetier = reg ? reg.isMetier : storeItem ? storeItem.appType === 'metier' : false;
      if (!isMetier) return false;

      await appsService.uninstallApp(workspaceId, appId);

      const nextUninstalled = uninstalledAppIds.includes(appId) ? uninstalledAppIds : [...uninstalledAppIds, appId];
      const nextExtras = installedExtraAppIds.filter((id) => id !== appId);
      const nextDock = dockItemIds.filter((id) => id !== appId);

      setUninstalledAppIds(nextUninstalled);
      setInstalledExtraAppIds(nextExtras);
      setDockItemIds(nextDock);
      appsService.saveLocalInstallState(nextUninstalled, nextExtras);
      appsService.saveDockOrder(workspaceId, nextDock).catch(() => {});

      onToast(`Application métier "${getAppName(appId)}" désinstallée`);
      return true;
    },
    [catalogMap, dockItemIds, getAppName, installedExtraAppIds, onToast, uninstalledAppIds, workspaceId]
  );

  return {
    catalog,
    visibleDesktopApps,
    dockItems,
    dockItemIds,
    uninstalledAppIds,
    installedExtraAppIds,
    toggleDockPin,
    removeFromDock,
    reorderDockItems,
    installApp,
    uninstallApp,
  };
}
