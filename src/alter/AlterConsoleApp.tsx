import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { AlterLogoA } from './components/AlterLogoA';
import { STORAGE_KEYS } from './config/env';
import { AuthView } from './features/auth/AuthView';
import { useAuthSession } from './hooks/useAuthSession';
import { useTheme } from './hooks/useTheme';
import type { AuthCredentials, AuthMode, ViewState, WorkspaceItem } from './types';

const WorkspaceSelectorView = lazy(() =>
  import('./features/workspaces/WorkspaceSelectorView').then((m) => ({ default: m.WorkspaceSelectorView }))
);
const DesktopView = lazy(() =>
  import('./features/desktop/DesktopView').then((m) => ({ default: m.DesktopView }))
);

const PageTransitionLoader: React.FC = () => (
  <div
    style={{
      position: 'relative',
      zIndex: 10,
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}
  >
    <AlterLogoA size={44} glow />
  </div>
);

/**
 * Fond néon léger (parallaxe rAF sans re-render React, sans blur(150px) coûteux).
 */
const NeonBackground: React.FC = React.memo(() => {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let rafId = 0;
    const handleMove = (e: MouseEvent) => {
      if (rafId) cancelAnimationFrame(rafId);
      const x = (e.clientX / window.innerWidth - 0.5) * 7.2;
      const y = (e.clientY / window.innerHeight - 0.5) * 7.2;
      rafId = requestAnimationFrame(() => {
        if (layerRef.current) {
          layerRef.current.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
        }
      });
    };
    window.addEventListener('mousemove', handleMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', handleMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      ref={layerRef}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1,
        pointerEvents: 'none',
        overflow: 'hidden',
        willChange: 'transform',
        transition: 'transform 0.9s ease-out',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          width: 760,
          height: 760,
          borderRadius: '50%',
          transform: 'translate(-50%, -50%)',
          background: 'var(--alter-neon-glow)',
          animation: 'fluo-subtle-center 14s ease-in-out infinite',
        }}
      />
    </div>
  );
});

export const AlterConsoleApp: React.FC = () => {
  const [viewState, setViewState] = useState<ViewState>('auth');
  const [currentWorkspace, setCurrentWorkspace] = useState<{ id: string; name: string }>(() => {
    try {
      const savedId = localStorage.getItem(STORAGE_KEYS.CURRENT_WORKSPACE_ID);
      return savedId ? { id: savedId, name: savedId } : { id: 'eva-studio', name: 'eva-studio' };
    } catch {
      return { id: 'eva-studio', name: 'eva-studio' };
    }
  });

  const handleSessionExpired = useCallback(() => {
    setViewState('auth');
  }, []);

  const { user, isRestoringSession, isSubmitting, authError, clearAuthError, login, register, updateUserStatus, logout } =
    useAuthSession(handleSessionExpired);

  const { theme, themePreference, setThemePreference, toggleTheme } = useTheme(viewState);

  // Restaure la vue workspace si une session valide existe déjà au chargement
  useEffect(() => {
    if (!isRestoringSession && user && viewState === 'auth') {
      setViewState('workspace');
    }
  }, [isRestoringSession, user, viewState]);

  // Préchargement silencieux en tâche de fond des vues suivantes après le premier rendu
  useEffect(() => {
    const warmup = () => {
      import('./features/workspaces/WorkspaceSelectorView').catch(() => {});
      import('./features/desktop/DesktopView').catch(() => {});
    };

    const idle = (window as unknown as { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback;
    if (typeof idle === 'function') {
      idle(warmup);
    } else {
      const timer = setTimeout(warmup, 120);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAuthSubmit = useCallback(
    async (mode: AuthMode, credentials: AuthCredentials) => {
      try {
        if (mode === 'signin') await login(credentials);
        else await register(credentials);
        setViewState('workspace');
      } catch {
        // L'erreur est déjà exposée via authError dans AuthView
      }
    },
    [login, register]
  );

  const handleSelectWorkspace = useCallback((workspace: WorkspaceItem) => {
    setCurrentWorkspace({ id: workspace.id, name: workspace.name });
    try {
      localStorage.setItem(STORAGE_KEYS.CURRENT_WORKSPACE_ID, workspace.id);
    } catch {}
    setViewState('app');
  }, []);

  const handleLogout = useCallback(async () => {
    await logout();
    setViewState('auth');
  }, [logout]);

  return (
    <div
      style={{
        position: 'relative',
        minHeight: '100vh',
        width: '100vw',
        overflowX: 'hidden',
        fontFamily: 'var(--alter-font-sans)',
        color: 'var(--alter-text-primary)',
      }}
    >
      <div className="alter-dot-bg" aria-hidden="true" />
      {viewState === 'app' && <NeonBackground />}

      {viewState === 'app' && user ? (
        <div key="desktop-view" style={{ width: '100%', minHeight: '100vh' }}>
          <Suspense fallback={<PageTransitionLoader />}>
            <DesktopView
              theme={theme}
              themePreference={themePreference}
              onThemePreferenceChange={setThemePreference}
              user={user}
              onUpdateUserStatus={updateUserStatus}
              workspaceId={currentWorkspace.id}
              workspaceName={currentWorkspace.name}
              onLogout={handleLogout}
              onSwitchWorkspace={() => setViewState('workspace')}
              onToggleTheme={toggleTheme}
            />
          </Suspense>
        </div>
      ) : viewState === 'workspace' ? (
        <Suspense fallback={<PageTransitionLoader />}>
          <WorkspaceSelectorView
            theme={theme}
            themePreference={themePreference}
            onThemePreferenceChange={setThemePreference}
            userEmail={user?.email}
            onLogout={handleLogout}
            onSelectWorkspace={handleSelectWorkspace}
          />
        </Suspense>
      ) : (
        <AuthView
          theme={theme}
          isSubmitting={isSubmitting}
          errorMessage={authError}
          onClearError={clearAuthError}
          onSubmit={handleAuthSubmit}
        />
      )}
    </div>
  );
};

export default AlterConsoleApp;
