import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { preloadDesktopAssets } from '../../assets/assetRegistry';
import { AlterWiiAppIcon } from '../../components/AlterAppIcons';
import { AlterInteractiveTutorial } from '../../components/AlterInteractiveTutorial';
import { AlterOrbMascot } from '../../components/AlterOrbMascot';
import { useDesktopApps } from '../../hooks/useDesktopApps';
import { useDesktopPreferences } from '../../hooks/useDesktopPreferences';
import { useNotifications } from '../../hooks/useNotifications';
import type {
  DesktopAppItem,
  ThemeMode,
  ThemePreference,
  UserProfile,
  UserProfileStatus,
} from '../../types';
import { DesktopFooterDock } from './DesktopFooterDock';
import { DesktopHeader } from './DesktopHeader';

const AppStoreView = lazy(() =>
  import('../app-store/AppStoreView').then((m) => ({ default: m.AppStoreView }))
);
const CrmView = lazy(() => import('../crm/CrmView').then((m) => ({ default: m.CrmView })));
const AlterAiWindow = lazy(() =>
  import('./AlterAiWindow').then((m) => ({ default: m.AlterAiWindow }))
);
const AlterSpotlightSearch = lazy(() =>
  import('./AlterSpotlightSearch').then((m) => ({ default: m.AlterSpotlightSearch }))
);

// Décode automatiquement les icônes et la mascotte dès que le chunk Desktop est préchargé
if (typeof window !== 'undefined') {
  const idle = (window as unknown as { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback;
  if (typeof idle === 'function') idle(() => void preloadDesktopAssets());
  else setTimeout(() => void preloadDesktopAssets(), 50);
}

export interface DesktopViewProps {
  theme: ThemeMode;
  themePreference?: ThemePreference;
  onThemePreferenceChange?: (pref: ThemePreference) => void;
  user: UserProfile;
  onUpdateUserStatus: (status: UserProfileStatus) => void;
  onLogout: () => void;
  onOpenStatus?: () => void;
  onToggleTheme?: () => void;
  workspaceId: string;
  workspaceName: string;
  onSwitchWorkspace?: () => void;
}

const DesktopAppTile: React.FC<{
  app: DesktopAppItem;
  theme: ThemeMode;
  isSelected?: boolean;
  isPinnedToDock?: boolean;
  canPin?: boolean;
  onToggleDockPin?: () => void;
  onClick: () => void;
}> = React.memo(({ app, theme, isSelected, isPinnedToDock, canPin = true, onToggleDockPin, onClick }) => {
  const isDark = theme === 'dark';

  return (
    <div
      id={`alter-desktop-app-${app.id}`}
      data-app-id={app.id}
      className="alter-desktop-app-item"
      onClick={onClick}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        width: 114,
        padding: '8px 4px',
        borderRadius: 18,
        cursor: 'pointer',
        userSelect: 'none',
        position: 'relative',
      }}
    >
      <div style={{ position: 'relative' }}>
        <AlterWiiAppIcon appId={app.id} iconSrc={app.iconSrc} theme={theme} size={84} isSelected={isSelected} />

        {canPin && onToggleDockPin && (
          <button
            type="button"
            className="alter-desktop-app-pin"
            data-pinned={isPinnedToDock ? 'true' : undefined}
            title={isPinnedToDock ? 'Retirer de la barre inférieure' : 'Épingler à la barre inférieure'}
            aria-label={isPinnedToDock ? `Retirer ${app.name} de la barre inférieure` : `Épingler ${app.name} à la barre inférieure`}
            onClick={(e) => {
              e.stopPropagation();
              onToggleDockPin();
            }}
            style={{
              position: 'absolute',
              top: -6,
              right: -6,
              width: 24,
              height: 24,
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: isPinnedToDock
                ? '1.5px solid #ffffff'
                : isDark
                  ? '1px solid rgba(255, 255, 255, 0.25)'
                  : '1px solid rgba(15, 23, 42, 0.14)',
              backgroundColor: isPinnedToDock
                ? '#FF6B00'
                : isDark
                  ? 'rgba(18, 20, 29, 0.92)'
                  : 'rgba(255, 255, 255, 0.96)',
              color: isPinnedToDock ? '#ffffff' : isDark ? 'rgba(255, 255, 255, 0.8)' : '#475569',
              boxShadow: '0 4px 10px rgba(0, 0, 0, 0.22)',
              cursor: 'pointer',
              zIndex: 4,
              padding: 0,
            }}
          >
            <svg viewBox="0 0 24 24" width="12" height="12" fill={isPinnedToDock ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 17v5" />
              <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
            </svg>
          </button>
        )}
      </div>

      <span
        style={{
          marginTop: 10,
          fontSize: 13,
          fontWeight: 600,
          color: 'var(--alter-text-primary)',
          textAlign: 'center',
          lineHeight: 1.28,
          letterSpacing: '-0.01em',
          textShadow: isDark ? '0 1px 4px rgba(0, 0, 0, 0.9)' : '0 1px 2px rgba(255, 255, 255, 0.9)',
          maxWidth: '100%',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
        }}
      >
        {app.name}
      </span>
    </div>
  );
});

export const DesktopView: React.FC<DesktopViewProps> = ({
  theme,
  themePreference = 'system',
  onThemePreferenceChange,
  user,
  onUpdateUserStatus,
  onLogout,
  onOpenStatus,
  onToggleTheme,
  workspaceId,
  workspaceName,
  onSwitchWorkspace,
}) => {
  const isDark = theme === 'dark';

  const [isAiOpen, setIsAiOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAppStoreOpen, setIsAppStoreOpen] = useState(false);
  const [isCrmOpen, setIsCrmOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isTutorialOpen, setIsTutorialOpen] = useState<boolean>(true);
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);
  const [activeNotification, setActiveNotification] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((msg: string, duration = 2300) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setActiveNotification(msg);
    toastTimerRef.current = setTimeout(() => {
      setActiveNotification(null);
      toastTimerRef.current = null;
    }, duration);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Décodage GPU des icônes + préchargement silencieux des sous-vues du Bureau
  useEffect(() => {
    preloadDesktopAssets();

    const prefetchSubViews = () => {
      import('../app-store/AppStoreView').catch(() => {});
      import('../crm/CrmView').catch(() => {});
      import('./AlterAiWindow').catch(() => {});
      import('./AlterSpotlightSearch').catch(() => {});
    };

    const idle = (window as unknown as { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback;
    if (typeof idle === 'function') {
      idle(prefetchSubViews);
    } else {
      const t = setTimeout(prefetchSubViews, 80);
      return () => clearTimeout(t);
    }
  }, []);

  const { notifications, markAllRead, markRead } = useNotifications(workspaceId);

  const {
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
  } = useDesktopApps(workspaceId, showToast);

  const shortcutCallbacks = useMemo(
    () => ({
      onToggleSearch: () => setIsSearchOpen((prev) => !prev),
      onToggleApps: () => {
        setIsCrmOpen(false);
        setIsAppStoreOpen((prev) => !prev);
      },
      onToggleAi: () => setIsAiOpen((prev) => !prev),
      onGoHome: () => {
        setIsAiOpen(false);
        setIsAppStoreOpen(false);
        setIsCrmOpen(false);
        setSelectedAppId(null);
      },
      onToggleNotifications: () => setIsNotificationsOpen((prev) => !prev),
    }),
    []
  );

  const {
    shortcuts,
    accessibility,
    updateShortcut,
    resetShortcuts,
    updateAccessibility,
    resetAccessibility,
  } = useDesktopPreferences(shortcutCallbacks);

  const handleUninstallFromStore = useCallback(
    async (appId: string) => {
      const removed = await uninstallApp(appId);
      if (removed && appId === 'crm') {
        setIsCrmOpen(false);
      }
    },
    [uninstallApp]
  );

  const handleDesktopAppClick = useCallback(
    (appId: string) => {
      setSelectedAppId(appId);
      if (appId === 'ia') {
        setIsAiOpen(true);
        return;
      }
      if (appId === 'apps') {
        setIsCrmOpen(false);
        setIsAppStoreOpen((prev) => !prev);
        return;
      }
      if (appId === 'crm') {
        setIsAppStoreOpen(false);
        setIsAiOpen(false);
        setIsTutorialOpen(false);
        setIsCrmOpen(true);
        return;
      }

      setIsCrmOpen(false);
      const app = visibleDesktopApps.find((a) => a.id === appId);
      const appName = app ? app.name : appId.charAt(0).toUpperCase() + appId.slice(1);
      showToast(`Application "${appName}" en cours de déploiement`, 1800);
    },
    [showToast, visibleDesktopApps]
  );

  const orbAnchorSide = useMemo<{ right: number }>(() => ({ right: 28 }), []);

  return (
    <div style={{ position: 'relative', minHeight: '100vh', width: '100vw', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      <DesktopHeader
        theme={theme}
        themePreference={themePreference}
        onThemePreferenceChange={onThemePreferenceChange}
        user={user}
        workspaceName={workspaceName}
        userStatus={user.status}
        onStatusChange={onUpdateUserStatus}
        notifications={notifications}
        isNotificationsOpen={isNotificationsOpen}
        onToggleNotifications={() => setIsNotificationsOpen((prev) => !prev)}
        onCloseNotifications={() => setIsNotificationsOpen(false)}
        onMarkAllRead={markAllRead}
        onMarkRead={markRead}
        shortcuts={shortcuts}
        onUpdateShortcut={updateShortcut}
        onResetShortcuts={resetShortcuts}
        accessibility={accessibility}
        onUpdateAccessibility={updateAccessibility}
        onResetAccessibility={resetAccessibility}
        onOpenSearch={() => setIsSearchOpen(true)}
        onLogout={onLogout}
        onSwitchWorkspace={onSwitchWorkspace}
      />

      <main
        style={{
          position: 'relative',
          zIndex: 20,
          flex: 1,
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '88px 32px 116px',
          pointerEvents: 'auto',
        }}
      >
        <nav
          id="alter-desktop-apps-container"
          aria-label="Applications"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            alignItems: 'flex-start',
            gap: '26px 32px',
            maxWidth: visibleDesktopApps.length > 8 ? 860 : 580,
            animation: 'fadeInScale 0.24s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          {visibleDesktopApps.map((app) => (
            <DesktopAppTile
              key={app.id}
              app={app}
              theme={theme}
              isSelected={selectedAppId === app.id}
              isPinnedToDock={dockItemIds.includes(app.id)}
              canPin={app.id !== 'apps'}
              onToggleDockPin={() => toggleDockPin(app.id)}
              onClick={() => handleDesktopAppClick(app.id)}
            />
          ))}
        </nav>
      </main>

      <DesktopFooterDock
        theme={theme}
        items={dockItems}
        onUnpinItem={removeFromDock}
        onReorderItems={reorderDockItems}
        activeItem={
          isAppStoreOpen
            ? 'apps'
            : isCrmOpen
              ? 'crm'
              : !isAppStoreOpen && !isCrmOpen && !isAiOpen
                ? 'home'
                : null
        }
        onHomeClick={shortcutCallbacks.onGoHome}
        onAppClick={(appId) => {
          setIsAiOpen(false);
          setIsAppStoreOpen(false);
          handleDesktopAppClick(appId);
        }}
        onAppsClick={() => {
          setIsCrmOpen(false);
          setIsAppStoreOpen((prev) => !prev);
        }}
        onSettingsClick={() => {
          setIsAppStoreOpen(false);
          setIsCrmOpen(false);
          handleDesktopAppClick('parametres');
        }}
      />

      {!isAiOpen && (
        <div
          id="alter-floating-ai-mascot"
          style={{
            position: 'fixed',
            bottom: 24,
            ...orbAnchorSide,
            zIndex: 80,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <AlterOrbMascot size={48} onClick={() => setIsAiOpen(true)} />
        </div>
      )}

      <Suspense fallback={null}>
        {isAiOpen && (
          <AlterAiWindow
            theme={theme}
            workspaceId={workspaceId}
            side={orbAnchorSide}
            onClose={() => setIsAiOpen(false)}
          />
        )}

        {isAppStoreOpen && (
          <AppStoreView
            theme={theme}
            catalog={catalog}
            onClose={() => setIsAppStoreOpen(false)}
            onOpenApp={(appId) => {
              setIsAppStoreOpen(false);
              handleDesktopAppClick(appId);
            }}
            uninstalledAppIds={uninstalledAppIds}
            installedExtraAppIds={installedExtraAppIds}
            dockItemIds={dockItemIds}
            onToggleDockPin={toggleDockPin}
            onInstallApp={installApp}
            onUninstallApp={handleUninstallFromStore}
          />
        )}

        {isCrmOpen && (
          <CrmView
            theme={theme}
            workspaceId={workspaceId}
            userName={user.name}
            onClose={() => setIsCrmOpen(false)}
          />
        )}

        {isSearchOpen && (
          <AlterSpotlightSearch
            theme={theme}
            workspaceName={workspaceName}
            onClose={() => setIsSearchOpen(false)}
            onSelectAction={showToast}
            onOpenApp={handleDesktopAppClick}
            onOpenAi={() => setIsAiOpen(true)}
            onOpenAppStore={() => setIsAppStoreOpen(true)}
            onOpenStatus={onOpenStatus}
            onToggleTheme={onToggleTheme}
            onLogout={onLogout}
          />
        )}
      </Suspense>

      {activeNotification && (
        <div
          style={{
            position: 'fixed',
            bottom: 30,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 99,
            padding: '10px 20px',
            borderRadius: 9999,
            backgroundColor: isDark ? 'rgba(18, 20, 29, 0.92)' : 'rgba(255, 255, 255, 0.96)',
            backdropFilter: 'blur(24px)',
            border: isDark ? '1px solid rgba(255, 255, 255, 0.15)' : '1px solid rgba(0, 0, 0, 0.1)',
            boxShadow: '0 12px 30px rgba(0, 0, 0, 0.25)',
            fontSize: 12.5,
            fontWeight: 700,
            color: 'var(--alter-text-primary)',
            animation: 'fadeIn 0.18s ease',
          }}
        >
          {activeNotification}
        </div>
      )}

      <AlterInteractiveTutorial
        theme={theme}
        isOpen={isTutorialOpen}
        onClose={() => setIsTutorialOpen(false)}
        onOpenAppStore={() => {
          setIsTutorialOpen(false);
          setIsAppStoreOpen(true);
        }}
        onOpenAi={() => {
          setIsTutorialOpen(false);
          setIsAiOpen(true);
        }}
      />
    </div>
  );
};

export default DesktopView;
