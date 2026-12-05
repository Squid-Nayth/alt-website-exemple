// ── Types Espaces de Travail Multi-Tenant ──────────────────────────────────

export type WorkspaceRole = 'Propriétaire' | 'Administrateur' | 'Membre';

export interface WorkspaceMember {
  id: string;
  name: string;
  email: string;
  role: WorkspaceRole;
  color: string;
  initials: string;
}

export interface WorkspaceItem {
  id: string;
  name: string;
  description: string;
  role: WorkspaceRole;
  accentColor: string;
  membersCount: number;
  appsCount: number;
  members: WorkspaceMember[];
  region: string;
  plan: string;
  isPrimary?: boolean;
}

export interface CreateWorkspacePayload {
  name: string;
  description?: string;
  accentColor: string;
}

export interface UpdateWorkspacePayload {
  name: string;
  description: string;
  accentColor: string;
}
