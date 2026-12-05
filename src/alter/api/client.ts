// ── Client HTTP Centralisé ALTER ───────────────────────────────────────────
// Injecte automatiquement :
//  - Authorization: Bearer <token>
//  - X-Alter-Workspace: <workspaceId> (contexte multi-tenant)
//  - Content-Type: application/json
//  - Timeout via AbortController (15s par défaut)

import { API_BASE_URL, API_TIMEOUT_MS, STORAGE_KEYS } from '../config/env';

export class AlterApiError extends Error {
  status: number;
  details?: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.name = 'AlterApiError';
    this.status = status;
    this.details = details;
  }
}

type UnauthorizedHandler = () => void;
let unauthorizedHandler: UnauthorizedHandler | null = null;

/** Permet au hook d'authentification de réagir automatiquement aux réponses HTTP 401 */
export function registerUnauthorizedHandler(handler: UnauthorizedHandler | null): void {
  unauthorizedHandler = handler;
}

export function getAuthToken(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
  } catch {
    return null;
  }
}

export function setAuthToken(token: string | null): void {
  try {
    if (token) localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
    else localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
  } catch {}
}

export interface ApiRequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  workspaceId?: string;
  timeoutMs?: number;
}

export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  if (!API_BASE_URL) {
    throw new AlterApiError(503, 'Aucun serveur backend configuré (VITE_API_BASE_URL manquant).');
  }

  const { body, workspaceId, timeoutMs = API_TIMEOUT_MS, signal, ...fetchOptions } = options;

  const headers = new Headers(fetchOptions.headers);
  if (body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const token = getAuthToken();
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  if (workspaceId) {
    headers.set('X-Alter-Workspace', workspaceId);
  }

  const controller = new AbortController();
  const timerId = setTimeout(() => controller.abort(), timeoutMs);
  if (signal) {
    if (signal.aborted) controller.abort();
    else signal.addEventListener('abort', () => controller.abort(), { once: true });
  }

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...fetchOptions,
      headers,
      signal: controller.signal,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    if (response.status === 401 && unauthorizedHandler && path !== '/auth/login' && path !== '/auth/register') {
      setAuthToken(null);
      unauthorizedHandler();
    }

    if (!response.ok) {
      let errPayload: unknown;
      try {
        errPayload = await response.json();
      } catch {
        errPayload = await response.text().catch(() => null);
      }
      const message =
        typeof errPayload === 'object' &&
        errPayload !== null &&
        'message' in errPayload &&
        typeof (errPayload as { message?: unknown }).message === 'string'
          ? (errPayload as { message: string }).message
          : `Erreur API ${response.status}`;
      throw new AlterApiError(response.status, message, errPayload);
    }

    if (response.status === 204) {
      return undefined as T;
    }

    const text = await response.text();
    return (text ? JSON.parse(text) : undefined) as T;
  } finally {
    clearTimeout(timerId);
  }
}
