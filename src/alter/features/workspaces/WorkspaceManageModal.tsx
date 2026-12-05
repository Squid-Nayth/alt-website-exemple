import React, { useState } from 'react';
import type { ThemeMode, UpdateWorkspacePayload, WorkspaceItem, WorkspaceRole } from '../../types';
import { getWorkspaceInitials, WORKSPACE_ACCENT_PALETTE } from './workspaceUtils';

const IconUsers = ({ size = 14 }: { size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

const IconTrash = ({ size = 13 }: { size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
  </svg>
);

const IconArrowRight = ({ size = 14 }: { size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </svg>
);

interface WorkspaceManageModalProps {
  theme: ThemeMode;
  workspace: WorkspaceItem;
  initialTab: 'general' | 'members' | 'settings';
  canDelete: boolean;
  onClose: () => void;
  onUpdate: (workspaceId: string, payload: UpdateWorkspacePayload) => Promise<void>;
  onInviteMember: (workspaceId: string, email: string, role: WorkspaceRole) => Promise<void>;
  onRemoveMember: (workspaceId: string, memberId: string) => Promise<void>;
  onDelete: (workspaceId: string) => Promise<void>;
  onOpenWorkspace: (ws: WorkspaceItem) => void;
}

export const WorkspaceManageModal: React.FC<WorkspaceManageModalProps> = ({
  theme,
  workspace,
  initialTab,
  canDelete,
  onClose,
  onUpdate,
  onInviteMember,
  onRemoveMember,
  onDelete,
  onOpenWorkspace,
}) => {
  const isDark = theme === 'dark';
  const [manageTab, setManageTab] = useState<'general' | 'members' | 'settings'>(initialTab);
  const [editName, setEditName] = useState(workspace.name);
  const [editDesc, setEditDesc] = useState(workspace.description);
  const [editColor, setEditColor] = useState(workspace.accentColor);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<WorkspaceRole>('Membre');
  const [saveFeedback, setSaveFeedback] = useState(false);

  const borderSubtle = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(15, 23, 42, 0.08)';
  const textPrimary = isDark ? '#ffffff' : '#0f172a';
  const textSecondary = isDark ? 'rgba(255, 255, 255, 0.58)' : '#64748b';

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim()) return;
    await onUpdate(workspace.id, {
      name: editName.trim(),
      description: editDesc.trim(),
      accentColor: editColor,
    });
    setSaveFeedback(true);
    setTimeout(() => setSaveFeedback(false), 2000);
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    await onInviteMember(workspace.id, inviteEmail, inviteRole);
    setInviteEmail('');
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1050,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.55)',
        backdropFilter: 'blur(8px)',
        animation: 'fadeIn 0.18s ease',
        padding: 16,
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: 500,
          borderRadius: 24,
          padding: '26px',
          backgroundColor: 'var(--alter-glass-strong)',
          backdropFilter: 'blur(32px) saturate(190%)',
          border: isDark ? '1px solid rgba(255, 255, 255, 0.15)' : '1px solid rgba(255, 255, 255, 0.9)',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.5)',
          animation: 'fadeInScale 0.22s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: workspace.accentColor,
                color: '#ffffff',
                fontSize: 13,
                fontWeight: 800,
              }}
            >
              {getWorkspaceInitials(workspace.name)}
            </div>
            <div>
              <h3 style={{ fontSize: 17, fontWeight: 700, margin: 0, color: textPrimary }}>
                Gérer « {workspace.name} »
              </h3>
              <span style={{ fontSize: 12, color: textSecondary }}>
                {workspace.role} · Plan {workspace.plan}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: 18,
              cursor: 'pointer',
              color: textSecondary,
              padding: 4,
              lineHeight: 1,
            }}
          >
            ✕
          </button>
        </div>

        <div
          style={{
            display: 'flex',
            gap: 6,
            padding: 4,
            borderRadius: 12,
            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(15, 23, 42, 0.04)',
            marginBottom: 18,
          }}
        >
          {[
            { id: 'general' as const, label: 'Général' },
            { id: 'members' as const, label: `Membres (${workspace.membersCount})` },
            { id: 'settings' as const, label: 'Paramètres' },
          ].map((tab) => {
            const active = manageTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setManageTab(tab.id)}
                style={{
                  flex: 1,
                  height: 32,
                  borderRadius: 9,
                  border: 'none',
                  fontSize: 12,
                  fontWeight: active ? 700 : 600,
                  cursor: 'pointer',
                  backgroundColor: active ? (isDark ? 'rgba(255, 255, 255, 0.12)' : '#ffffff') : 'transparent',
                  color: active ? textPrimary : textSecondary,
                  boxShadow: active ? '0 2px 6px rgba(0, 0, 0, 0.08)' : 'none',
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {manageTab === 'general' && (
          <form onSubmit={handleSaveSettings} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6, color: textPrimary }}>
                Nom de l'espace
              </label>
              <input
                type="text"
                required
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                style={{
                  width: '100%',
                  height: 38,
                  borderRadius: 10,
                  padding: '0 12px',
                  fontSize: 13,
                  border: `1px solid ${borderSubtle}`,
                  backgroundColor: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(15, 23, 42, 0.03)',
                  color: textPrimary,
                  outline: 'none',
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6, color: textPrimary }}>
                Description
              </label>
              <input
                type="text"
                value={editDesc}
                onChange={(e) => setEditDesc(e.target.value)}
                style={{
                  width: '100%',
                  height: 38,
                  borderRadius: 10,
                  padding: '0 12px',
                  fontSize: 13,
                  border: `1px solid ${borderSubtle}`,
                  backgroundColor: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(15, 23, 42, 0.03)',
                  color: textPrimary,
                  outline: 'none',
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 8, color: textPrimary }}>
                Couleur de l'espace
              </label>
              <div style={{ display: 'flex', gap: 10 }}>
                {WORKSPACE_ACCENT_PALETTE.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setEditColor(color)}
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      backgroundColor: color,
                      border: editColor === color ? `3px solid ${textPrimary}` : '2px solid transparent',
                      cursor: 'pointer',
                      transform: editColor === color ? 'scale(1.1)' : 'scale(1)',
                      transition: 'transform 0.15s ease',
                    }}
                  />
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 8, gap: 10 }}>
              {canDelete ? (
                <button
                  type="button"
                  onClick={async () => {
                    await onDelete(workspace.id);
                    onClose();
                  }}
                  style={{
                    height: 38,
                    padding: '0 12px',
                    borderRadius: 10,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    border: '1px solid rgba(239, 68, 68, 0.3)',
                    backgroundColor: 'rgba(239, 68, 68, 0.08)',
                    color: '#ef4444',
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  <IconTrash size={13} />
                  <span>Supprimer</span>
                </button>
              ) : (
                <span />
              )}

              <button
                type="submit"
                style={{
                  height: 38,
                  padding: '0 16px',
                  borderRadius: 10,
                  border: 'none',
                  backgroundImage: 'linear-gradient(135deg, #FF7A00 0%, #FF5100 100%)',
                  color: '#ffffff',
                  fontSize: 12.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                  boxShadow: '0 4px 12px rgba(255, 107, 0, 0.35)',
                }}
              >
                {saveFeedback ? 'Enregistré ✓' : 'Enregistrer'}
              </button>
            </div>
          </form>
        )}

        {manageTab === 'members' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <form onSubmit={handleInvite} style={{ display: 'flex', gap: 8 }}>
              <input
                type="email"
                required
                placeholder="Inviter par e-mail..."
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                style={{
                  flex: 1,
                  height: 36,
                  borderRadius: 10,
                  padding: '0 12px',
                  fontSize: 12.5,
                  border: `1px solid ${borderSubtle}`,
                  backgroundColor: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(15, 23, 42, 0.03)',
                  color: textPrimary,
                  outline: 'none',
                }}
              />
              <select
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value as WorkspaceRole)}
                style={{
                  height: 36,
                  borderRadius: 10,
                  padding: '0 8px',
                  fontSize: 12,
                  border: `1px solid ${borderSubtle}`,
                  backgroundColor: isDark ? '#1e2230' : '#ffffff',
                  color: textPrimary,
                  outline: 'none',
                }}
              >
                <option value="Membre">Membre</option>
                <option value="Administrateur">Admin</option>
              </select>
              <button
                type="submit"
                style={{
                  height: 36,
                  padding: '0 14px',
                  borderRadius: 10,
                  border: 'none',
                  backgroundColor: '#FF6B00',
                  color: '#ffffff',
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Inviter
              </button>
            </form>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 220, overflowY: 'auto' }}>
              {workspace.members.map((member) => (
                <div
                  key={member.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 10px',
                    borderRadius: 12,
                    backgroundColor: isDark ? 'rgba(255, 255, 255, 0.04)' : 'rgba(15, 23, 42, 0.03)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div
                      style={{
                        width: 30,
                        height: 30,
                        borderRadius: '50%',
                        backgroundColor: member.color,
                        color: '#ffffff',
                        fontSize: 11,
                        fontWeight: 700,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {member.initials}
                    </div>
                    <div>
                      <div style={{ fontSize: 12.5, fontWeight: 600, color: textPrimary }}>{member.name}</div>
                      <div style={{ fontSize: 11, color: textSecondary }}>{member.email}</div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 600,
                        padding: '3px 8px',
                        borderRadius: 8,
                        backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(15, 23, 42, 0.06)',
                        color: textSecondary,
                      }}
                    >
                      {member.role}
                    </span>
                    {member.role !== 'Propriétaire' && (
                      <button
                        type="button"
                        onClick={() => onRemoveMember(workspace.id, member.id)}
                        title="Retirer le membre"
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#ef4444',
                          cursor: 'pointer',
                          padding: 4,
                          display: 'flex',
                        }}
                      >
                        <IconTrash size={13} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {manageTab === 'settings' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div
                style={{
                  padding: 12,
                  borderRadius: 12,
                  border: `1px solid ${borderSubtle}`,
                  backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(15, 23, 42, 0.02)',
                }}
              >
                <div style={{ fontSize: 11, color: textSecondary }}>Région de stockage</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: textPrimary, marginTop: 4 }}>{workspace.region}</div>
              </div>
              <div
                style={{
                  padding: 12,
                  borderRadius: 12,
                  border: `1px solid ${borderSubtle}`,
                  backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(15, 23, 42, 0.02)',
                }}
              >
                <div style={{ fontSize: 11, color: textSecondary }}>Applications installées</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#FF6B00', marginTop: 4 }}>
                  {workspace.appsCount} applications actives
                </div>
              </div>
            </div>

            <div
              style={{
                padding: 12,
                borderRadius: 12,
                border: `1px solid ${borderSubtle}`,
                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(15, 23, 42, 0.02)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ fontSize: 12.5, fontWeight: 700, color: textPrimary }}>Identifiant technique (Tenant ID)</div>
                <div style={{ fontSize: 11.5, color: textSecondary, fontFamily: 'monospace', marginTop: 2 }}>
                  {workspace.id}
                </div>
              </div>
              <IconUsers size={16} />
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenWorkspace(workspace);
              }}
              style={{
                marginTop: 4,
                width: '100%',
                height: 40,
                borderRadius: 10,
                border: 'none',
                backgroundImage: 'linear-gradient(135deg, #FF7A00 0%, #FF5100 100%)',
                color: '#ffffff',
                fontSize: 13,
                fontWeight: 700,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                boxShadow: '0 4px 14px rgba(255, 107, 0, 0.35)',
              }}
            >
              <span>Ouvrir cet espace de travail</span>
              <IconArrowRight size={14} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
