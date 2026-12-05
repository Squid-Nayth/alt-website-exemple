import { IS_BACKEND_CONNECTED, STORAGE_KEYS } from '../config/env';
import type { AuthCredentials, AuthSession, UserProfile, UserProfileStatus } from '../types';
import { apiRequest, getAuthToken, setAuthToken } from './client';
import { API_ENDPOINTS } from './endpoints';

const readStoredUser = (): UserProfile | null => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.AUTH_USER);
    return raw ? (JSON.parse(raw) as UserProfile) : null;
  } catch {
    return null;
  }
};

const writeStoredUser = (user: UserProfile | null): void => {
  try {
    if (user) localStorage.setItem(STORAGE_KEYS.AUTH_USER, JSON.stringify(user));
    else localStorage.removeItem(STORAGE_KEYS.AUTH_USER);
  } catch {}
};

const buildMockSession = (credentials: AuthCredentials): AuthSession => {
  const email = credentials.emailOrUsername.trim() || 'nathan@alter.network';
  const name =
    credentials.name?.trim() ||
    (credentials.emailOrUsername.includes('@')
      ? credentials.emailOrUsername
          .split('@')[0]
          .split(/[._-]+/)
          .filter(Boolean)
          .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
          .join(' ') || 'Nathan Michel'
      : 'Nathan Michel');

  const user: UserProfile = {
    id: 'user-1',
    name,
    username: credentials.username?.trim() || email.split('@')[0] || 'nathan',
    email,
    avatarInitials: name.charAt(0).toUpperCase() || 'A',
    status: 'online',
  };

  return { token: 'mock-jwt-token', user };
};

/**
 * Service d'authentification & session utilisateur.
 */
export const authService = {
  /** POST /auth/login → AuthSession */
  async login(credentials: AuthCredentials): Promise<AuthSession> {
    if (IS_BACKEND_CONNECTED) {
      const session = await apiRequest<AuthSession>(API_ENDPOINTS.AUTH.LOGIN, {
        method: 'POST',
        body: credentials,
      });
      setAuthToken(session.token);
      writeStoredUser(session.user);
      return session;
    }

    const session = buildMockSession(credentials);
    setAuthToken(session.token);
    writeStoredUser(session.user);
    return session;
  },

  /** POST /auth/register → AuthSession */
  async register(credentials: AuthCredentials): Promise<AuthSession> {
    if (IS_BACKEND_CONNECTED) {
      const session = await apiRequest<AuthSession>(API_ENDPOINTS.AUTH.REGISTER, {
        method: 'POST',
        body: credentials,
      });
      setAuthToken(session.token);
      writeStoredUser(session.user);
      return session;
    }

    const session = buildMockSession(credentials);
    setAuthToken(session.token);
    writeStoredUser(session.user);
    return session;
  },

  /** GET /auth/me → Restaure la session courante si un jeton existe */
  async getCurrentSession(): Promise<AuthSession | null> {
    const token = getAuthToken();
    if (!token) return null;

    if (IS_BACKEND_CONNECTED) {
      try {
        const user = await apiRequest<UserProfile>(API_ENDPOINTS.AUTH.ME);
        writeStoredUser(user);
        return { token, user };
      } catch {
        setAuthToken(null);
        writeStoredUser(null);
        return null;
      }
    }

    const user = readStoredUser();
    return user ? { token, user } : null;
  },

  /** PATCH /auth/me/status → Met à jour le statut de présence utilisateur */
  async updateStatus(status: UserProfileStatus): Promise<void> {
    const current = readStoredUser();
    if (current) {
      writeStoredUser({ ...current, status });
    }
    if (IS_BACKEND_CONNECTED) {
      await apiRequest<void>(API_ENDPOINTS.AUTH.UPDATE_STATUS, {
        method: 'PATCH',
        body: { status },
      });
    }
  },

  /** POST /auth/logout → 204 */
  async logout(): Promise<void> {
    if (IS_BACKEND_CONNECTED && getAuthToken()) {
      await apiRequest<void>(API_ENDPOINTS.AUTH.LOGOUT, { method: 'POST' }).catch(() => {});
    }
    setAuthToken(null);
    writeStoredUser(null);
  },
};
