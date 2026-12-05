import React, { useMemo, useState } from 'react';
import { AlterLogoA } from '../../components/AlterLogoA';
import { LiquidSkeleton } from '../../components/AlterUiComponents';
import { useWorkspaces } from '../../hooks/useWorkspaces';
import type { ThemeMode, ThemePreference, WorkspaceItem } from '../../types';
import { AccountSettingsModal } from './AccountSettingsModal';
import { WorkspaceCreateModal } from './WorkspaceCreateModal';
import { WorkspaceManageModal } from './WorkspaceManageModal';
import { getWorkspaceInitials } from './workspaceUtils';

export interface WorkspaceSelectorViewProps {
  theme: ThemeMode;
  themePreference?: ThemePreference;
  onThemePreferenceChange?: (pref: ThemePreference) => void;
  userEmail?: string;
  onSelectWorkspace: (workspace: WorkspaceItem) => void;
  onLogout?: () => void;
}

const IconSettings = ({ size = 14 }: { size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </svg>
);

const IconArrowRight = ({ size = 14 }: { size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </svg>
);

export const WorkspaceSelectorView: React.FC<WorkspaceSelectorViewProps> = ({
  theme,
  themePreference = 'system',
  onThemePreferenceChange,
  userEmail,
  onSelectWorkspace,
  onLogout,
}) => {
  const isDark = theme === 'dark';
  const displayEmail = userEmail?.trim() || 'nathan@alter.network';

  const {
    workspaces,
    isLoading,
    error,
    createWorkspace,
    updateWorkspace,
    inviteMember,
    removeMember,
    deleteWorkspace,
  } = useWorkspaces(displayEmail);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isAccountSettingsOpen, setIsAccountSettingsOpen] = useState(false);
  const [manageState, setManageState] = useState<{
    workspaceId: string;
    tab: 'general' | 'members' | 'settings';
  } | null>(null);

  const managingWorkspace = useMemo(
    () => (manageState ? workspaces.find((w) => w.id === manageState.workspaceId) || null : null),
    [manageState, workspaces]
  );

  const borderSubtle = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(15, 23, 42, 0.08)';
  const textPrimary = 'var(--alter-text-primary)';
  const textSecondary = 'var(--alter-text-secondary)';

  return (
    <main
      style={{
        position: 'relative',
        zIndex: 10,
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 16px',
        animation: 'alterPageFadeIn 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      <div style={{ position: 'relative', zIndex: 10, width: '100%', maxWidth: 560, margin: '0 auto' }}>
        <div
          style={{
            position: 'relative',
            width: '100%',
            borderRadius: 28,
            padding: '34px 30px 28px',
            backgroundColor: 'var(--alter-glass-bg)',
            backdropFilter: 'blur(36px) saturate(190%)',
            WebkitBackdropFilter: 'blur(36px) saturate(190%)',
            border: '1px solid var(--alter-glass-border)',
            boxShadow: 'var(--alter-card-shadow)',
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: '10%',
              right: '10%',
              height: 1.5,
              background: isDark
                ? 'linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)'
                : 'linear-gradient(90deg, transparent, rgba(255,255,255,1), transparent)',
            }}
          />

          <div
            style={{
              textAlign: 'center',
              marginBottom: 24,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <div style={{ marginBottom: 14 }}>
              <AlterLogoA size={42} glow />
            </div>

            <h1 style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-0.02em', margin: '0 0 8px 0', color: textPrimary }}>
              Sélectionner un espace
            </h1>

            <p style={{ fontSize: 13, margin: 0, maxWidth: 400, color: textSecondary, lineHeight: 1.55 }}>
              Choisissez un espace pour retrouver votre équipe ou{' '}
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(true)}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  color: '#FF6B00',
                  fontWeight: 600,
                  fontSize: 13,
                  cursor: 'pointer',
                }}
              >
                créez-en un nouveau
              </button>
              .
            </p>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              paddingTop: 16,
              paddingBottom: 12,
              borderTop: `1px solid ${borderSubtle}`,
            }}
          >
            <div style={{ fontSize: 12.5, color: textSecondary }}>
              Espaces pour <strong style={{ color: textPrimary, fontWeight: 600 }}>{displayEmail}</strong>
            </div>

            <button
              type="button"
              onClick={() => setIsAccountSettingsOpen(true)}
              title="Réglages du compte et préférences"
              style={{
                height: 28,
                padding: '0 10px',
                borderRadius: 8,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                backgroundColor: 'transparent',
                border: `1px solid ${borderSubtle}`,
                color: textSecondary,
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <IconSettings size={12.5} />
              <span>Réglages</span>
            </button>
          </div>

          {error && (
            <div
              role="alert"
              style={{
                marginBottom: 10,
                padding: '8px 12px',
                borderRadius: 10,
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                color: '#ef4444',
                fontSize: 12,
              }}
            >
              {error}
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {isLoading ? (
              [1, 2, 3].map((i) => (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '12px 14px',
                    borderRadius: 16,
                    border: `1px solid ${borderSubtle}`,
                  }}
                >
                  <LiquidSkeleton theme={theme} width={36} height={36} circle />
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <LiquidSkeleton theme={theme} width="45%" height={14} borderRadius={4} />
                    <LiquidSkeleton theme={theme} width="25%" height={11} borderRadius={4} />
                  </div>
                </div>
              ))
            ) : (
              workspaces.map((ws) => {
                const visibleAvatars = ws.members.slice(0, 3);
                const extraCount = Math.max(0, ws.membersCount - visibleAvatars.length);

                return (
                  <div
                    key={ws.id}
                    className="alter-ws-row"
                    onClick={() => onSelectWorkspace(ws)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                      padding: '12px 14px',
                      borderRadius: 16,
                      cursor: 'pointer',
                      backgroundColor: isDark ? 'rgba(255, 255, 255, 0.02)' : 'rgba(255, 255, 255, 0.45)',
                      border: `1px solid ${borderSubtle}`,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0, flex: 1 }}>
                      <div
                        style={{
                          width: 36,
                          height: 36,
                          borderRadius: '50%',
                          flexShrink: 0,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          backgroundColor: ws.accentColor,
                          color: '#ffffff',
                          fontSize: 12.5,
                          fontWeight: 800,
                          letterSpacing: '0.02em',
                        }}
                      >
                        {getWorkspaceInitials(ws.name)}
                      </div>

                      <div style={{ minWidth: 0 }}>
                        <div
                          style={{
                            fontSize: 14.5,
                            fontWeight: 700,
                            color: textPrimary,
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {ws.name}
                        </div>
                        <div style={{ fontSize: 12, color: textSecondary, marginTop: 1 }}>{ws.role}</div>
                      </div>
                    </div>

                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        setManageState({ workspaceId: ws.id, tab: 'members' });
                      }}
                      title={`${ws.membersCount} membres — Cliquer pour gérer`}
                      style={{ display: 'flex', alignItems: 'center', padding: '2px 4px' }}
                    >
                      {visibleAvatars.map((member, idx) => (
                        <div
                          key={member.id}
                          title={`${member.name} (${member.role})`}
                          style={{
                            width: 24,
                            height: 24,
                            borderRadius: '50%',
                            backgroundColor: member.color,
                            color: '#ffffff',
                            fontSize: 9.5,
                            fontWeight: 700,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginLeft: idx === 0 ? 0 : -7,
                            border: isDark ? '2px solid #161923' : '2px solid #ffffff',
                            zIndex: 4 - idx,
                          }}
                        >
                          {member.initials}
                        </div>
                      ))}
                      {extraCount > 0 && (
                        <div
                          style={{
                            width: 24,
                            height: 24,
                            borderRadius: '50%',
                            backgroundColor: isDark ? '#2d3548' : '#e2e8f0',
                            color: isDark ? '#cbd5e1' : '#475569',
                            fontSize: 9.5,
                            fontWeight: 700,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginLeft: -7,
                            border: isDark ? '2px solid #161923' : '2px solid #ffffff',
                            zIndex: 0,
                          }}
                        >
                          +{extraCount}
                        </div>
                      )}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setManageState({ workspaceId: ws.id, tab: 'general' });
                        }}
                        title={`Gérer ${ws.name}`}
                        style={{
                          width: 30,
                          height: 30,
                          borderRadius: '50%',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          backgroundColor: 'transparent',
                          border: '1px solid transparent',
                          color: textSecondary,
                          cursor: 'pointer',
                        }}
                      >
                        <IconSettings size={14} />
                      </button>

                      <div
                        className="alter-ws-row-arrow"
                        style={{
                          width: 30,
                          height: 30,
                          borderRadius: '50%',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          backgroundColor: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(15, 23, 42, 0.05)',
                          color: textSecondary,
                        }}
                      >
                        <IconArrowRight size={14} />
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {onLogout && (
            <div
              style={{
                marginTop: 22,
                paddingTop: 16,
                borderTop: `1px solid ${borderSubtle}`,
                textAlign: 'center',
                fontSize: 12.5,
                color: textSecondary,
              }}
            >
              Vous ne voyez pas votre espace ?{' '}
              <button
                type="button"
                onClick={onLogout}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  color: '#FF6B00',
                  fontWeight: 600,
                  fontSize: 12.5,
                  cursor: 'pointer',
                }}
              >
                Essayer une autre adresse e-mail
              </button>
            </div>
          )}
        </div>

        {managingWorkspace && manageState && (
          <WorkspaceManageModal
            key={`${managingWorkspace.id}-${manageState.tab}`}
            theme={theme}
            workspace={managingWorkspace}
            initialTab={manageState.tab}
            canDelete={workspaces.length > 1}
            onClose={() => setManageState(null)}
            onUpdate={updateWorkspace}
            onInviteMember={inviteMember}
            onRemoveMember={removeMember}
            onDelete={deleteWorkspace}
            onOpenWorkspace={onSelectWorkspace}
          />
        )}

        {isAccountSettingsOpen && (
          <AccountSettingsModal
            theme={theme}
            themePreference={themePreference}
            displayEmail={displayEmail}
            workspacesCount={workspaces.length}
            onThemePreferenceChange={onThemePreferenceChange}
            onLogout={onLogout}
            onClose={() => setIsAccountSettingsOpen(false)}
          />
        )}

        {isCreateModalOpen && (
          <WorkspaceCreateModal
            theme={theme}
            onClose={() => setIsCreateModalOpen(false)}
            onCreate={createWorkspace}
          />
        )}
      </div>
    </main>
  );
};

export default WorkspaceSelectorView;
