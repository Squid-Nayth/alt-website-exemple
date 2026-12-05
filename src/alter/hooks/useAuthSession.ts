import { useCallback, useEffect, useState } from 'react';
import { authService } from '../api/auth.service';
import { registerUnauthorizedHandler } from '../api/client';
import type { AuthCredentials, UserProfile, UserProfileStatus } from '../types';

export function useAuthSession(onSessionExpired?: () => void) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isRestoringSession, setIsRestoringSession] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Restaure automatiquement une session active au rechargement de la page
  useEffect(() => {
    let active = true;
    authService
      .getCurrentSession()
      .then((session) => {
        if (!active) return;
        if (session) {
          setUser(session.user);
        }
      })
      .finally(() => {
        if (active) setIsRestoringSession(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Déconnexion propre si le backend répond HTTP 401
  useEffect(() => {
    registerUnauthorizedHandler(() => {
      setUser(null);
      onSessionExpired?.();
    });
    return () => registerUnauthorizedHandler(null);
  }, [onSessionExpired]);

  const login = useCallback(async (credentials: AuthCredentials): Promise<UserProfile> => {
    setIsSubmitting(true);
    setAuthError(null);
    try {
      const session = await authService.login(credentials);
      setUser(session.user);
      return session.user;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Échec de connexion.';
      setAuthError(message);
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const register = useCallback(async (credentials: AuthCredentials): Promise<UserProfile> => {
    setIsSubmitting(true);
    setAuthError(null);
    try {
      const session = await authService.register(credentials);
      setUser(session.user);
      return session.user;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Échec de l'inscription.";
      setAuthError(message);
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const updateUserStatus = useCallback((status: UserProfileStatus) => {
    setUser((prev) => (prev ? { ...prev, status } : prev));
    authService.updateStatus(status).catch(() => {});
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setUser(null);
    setAuthError(null);
  }, []);

  return {
    user,
    isRestoringSession,
    isSubmitting,
    authError,
    clearAuthError: () => setAuthError(null),
    login,
    register,
    updateUserStatus,
    logout,
  };
}
