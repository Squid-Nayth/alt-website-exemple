import { useCallback, useEffect, useState } from 'react';
import { workspaceService } from '../api/workspace.service';
import { IS_BACKEND_CONNECTED } from '../config/env';
import { DEFAULT_WORKSPACES } from '../mocks/workspace.mock';
import type {
  CreateWorkspacePayload,
  UpdateWorkspacePayload,
  WorkspaceItem,
  WorkspaceRole,
} from '../types';

export function useWorkspaces(ownerEmail: string) {
  const [workspaces, setWorkspaces] = useState<WorkspaceItem[]>(() =>
    IS_BACKEND_CONNECTED ? [] : DEFAULT_WORKSPACES
  );
  const [isLoading, setIsLoading] = useState<boolean>(IS_BACKEND_CONNECTED);
  const [error, setError] = useState<string | null>(null);

  const reloadWorkspaces = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const list = await workspaceService.list();
      setWorkspaces(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible de charger les espaces de travail.');
      if (!IS_BACKEND_CONNECTED) {
        setWorkspaces(DEFAULT_WORKSPACES);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    reloadWorkspaces();
  }, [reloadWorkspaces]);

  const createWorkspace = useCallback(
    async (payload: CreateWorkspacePayload): Promise<WorkspaceItem> => {
      const created = await workspaceService.create(payload, ownerEmail);
      setWorkspaces((prev) => [...prev, created]);
      return created;
    },
    [ownerEmail]
  );

  const updateWorkspace = useCallback(
    async (workspaceId: string, payload: UpdateWorkspacePayload): Promise<void> => {
      const updated = await workspaceService.update(workspaceId, payload);
      setWorkspaces((prev) => prev.map((ws) => (ws.id === workspaceId ? { ...ws, ...updated } : ws)));
    },
    []
  );

  const inviteMember = useCallback(
    async (workspaceId: string, email: string, role: WorkspaceRole): Promise<void> => {
      const newMember = await workspaceService.inviteMember(workspaceId, email, role);
      setWorkspaces((prev) =>
        prev.map((ws) =>
          ws.id === workspaceId
            ? { ...ws, membersCount: ws.membersCount + 1, members: [...ws.members, newMember] }
            : ws
        )
      );
    },
    []
  );

  const removeMember = useCallback(async (workspaceId: string, memberId: string): Promise<void> => {
    await workspaceService.removeMember(workspaceId, memberId);
    setWorkspaces((prev) =>
      prev.map((ws) =>
        ws.id === workspaceId
          ? {
              ...ws,
              membersCount: Math.max(1, ws.membersCount - 1),
              members: ws.members.filter((m) => m.id !== memberId),
            }
          : ws
      )
    );
  }, []);

  const deleteWorkspace = useCallback(async (workspaceId: string): Promise<void> => {
    await workspaceService.remove(workspaceId);
    setWorkspaces((prev) => prev.filter((w) => w.id !== workspaceId));
  }, []);

  return {
    workspaces,
    isLoading,
    error,
    reloadWorkspaces,
    createWorkspace,
    updateWorkspace,
    inviteMember,
    removeMember,
    deleteWorkspace,
  };
}
