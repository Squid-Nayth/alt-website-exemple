import { IS_BACKEND_CONNECTED } from '../config/env';
import { DEFAULT_WORKSPACES } from '../mocks/workspace.mock';
import type {
  CreateWorkspacePayload,
  UpdateWorkspacePayload,
  WorkspaceItem,
  WorkspaceMember,
  WorkspaceRole,
} from '../types';
import { apiRequest } from './client';
import { API_ENDPOINTS } from './endpoints';

/**
 * Service Multi-Tenant de gestion des Workspaces et de leurs membres.
 */
export const workspaceService = {
  /** GET /workspaces → WorkspaceItem[] */
  async list(): Promise<WorkspaceItem[]> {
    if (IS_BACKEND_CONNECTED) {
      return apiRequest<WorkspaceItem[]>(API_ENDPOINTS.WORKSPACES.LIST);
    }
    return DEFAULT_WORKSPACES;
  },

  /** POST /workspaces → WorkspaceItem */
  async create(payload: CreateWorkspacePayload, ownerEmail: string): Promise<WorkspaceItem> {
    if (IS_BACKEND_CONNECTED) {
      return apiRequest<WorkspaceItem>(API_ENDPOINTS.WORKSPACES.CREATE, {
        method: 'POST',
        body: payload,
      });
    }

    const initials = ownerEmail.split('@')[0].slice(0, 2).toUpperCase() || 'WS';
    return {
      id: `${payload.name.toLowerCase().replace(/[^a-z0-9_-]/g, '-')}-${Date.now().toString().slice(-4)}`,
      name: payload.name.trim(),
      description: payload.description?.trim() || 'Nouvel espace de travail configuré',
      role: 'Propriétaire',
      accentColor: payload.accentColor,
      membersCount: 1,
      appsCount: 6,
      region: 'Europe (Paris)',
      plan: 'Standard',
      members: [
        {
          id: `owner-${Date.now()}`,
          name: 'Vous',
          email: ownerEmail,
          role: 'Propriétaire',
          color: payload.accentColor,
          initials,
        },
      ],
    };
  },

  /** PATCH /workspaces/:id → WorkspaceItem */
  async update(workspaceId: string, payload: UpdateWorkspacePayload): Promise<Partial<WorkspaceItem>> {
    if (IS_BACKEND_CONNECTED) {
      return apiRequest<WorkspaceItem>(API_ENDPOINTS.WORKSPACES.UPDATE(workspaceId), {
        method: 'PATCH',
        body: payload,
        workspaceId,
      });
    }
    return payload;
  },

  /** POST /workspaces/:id/members → WorkspaceMember */
  async inviteMember(workspaceId: string, email: string, role: WorkspaceRole): Promise<WorkspaceMember> {
    if (IS_BACKEND_CONNECTED) {
      return apiRequest<WorkspaceMember>(API_ENDPOINTS.WORKSPACES.INVITE_MEMBER(workspaceId), {
        method: 'POST',
        body: { email, role },
        workspaceId,
      });
    }

    const rawName = email.split('@')[0].replace(/[._-]/g, ' ');
    const displayName = rawName
      .split(' ')
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');

    return {
      id: `m-${Date.now()}`,
      name: displayName || 'Collaborateur',
      email: email.trim(),
      role,
      color: '#3B82F6',
      initials: (displayName || email).slice(0, 2).toUpperCase(),
    };
  },

  /** DELETE /workspaces/:id/members/:memberId → 204 */
  async removeMember(workspaceId: string, memberId: string): Promise<void> {
    if (IS_BACKEND_CONNECTED) {
      await apiRequest<void>(API_ENDPOINTS.WORKSPACES.REMOVE_MEMBER(workspaceId, memberId), {
        method: 'DELETE',
        workspaceId,
      });
    }
  },

  /** DELETE /workspaces/:id → 204 */
  async remove(workspaceId: string): Promise<void> {
    if (IS_BACKEND_CONNECTED) {
      await apiRequest<void>(API_ENDPOINTS.WORKSPACES.REMOVE(workspaceId), {
        method: 'DELETE',
        workspaceId,
      });
    }
  },
};
