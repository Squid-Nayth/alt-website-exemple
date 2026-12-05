import React, { useEffect, useMemo, useState } from 'react';
import { crmService } from '../../api/crm.service';
import {
  CRM_EXTRA_DEV_VIEWS,
  CRM_TEAMSPACES,
  CRM_TEAMSPACE_BOTTOM_MODULES,
  CRM_TEAMSPACE_FOLDERS,
  CRM_TEAMSPACE_ROOT_MODULES,
  CRM_TOP_NAV_ITEMS,
} from '../../mocks/crm.mock';
import type { CrmNavLeaf, CrmTeamspace, ThemeMode } from '../../types';
import { CrmEmptyDevState } from './CrmEmptyDevState';
import { CrmHomeDashboard } from './CrmHomeDashboard';
import { CrmSidebar } from './CrmSidebar';
import { CrmTutorialOverlay } from './CrmTutorialOverlay';

export interface CrmViewProps {
  theme: ThemeMode;
  workspaceId: string;
  userName?: string;
  onClose: () => void;
}

export const CrmView: React.FC<CrmViewProps> = ({
  theme,
  workspaceId,
  userName = 'Nathan Michel',
  onClose,
}) => {
  const isDark = theme === 'dark';
  const [activeNavId, setActiveNavId] = useState<string>('home');
  const [recordSearch, setRecordSearch] = useState('');
  const [teamspaces, setTeamspaces] = useState<CrmTeamspace[]>(CRM_TEAMSPACES);
  const [selectedTeamspace, setSelectedTeamspace] = useState<CrmTeamspace>(CRM_TEAMSPACES[0]);
  const [isTeamspaceDropdownOpen, setIsTeamspaceDropdownOpen] = useState(false);
  const [isTeamspaceMenuOpen, setIsTeamspaceMenuOpen] = useState(false);
  const [isCrmTutorialOpen, setIsCrmTutorialOpen] = useState(true);

  useEffect(() => {
    let active = true;
    crmService
      .listTeamspaces(workspaceId)
      .then((list) => {
        if (!active || list.length === 0) return;
        setTeamspaces(list);
        setSelectedTeamspace(list[0]);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [workspaceId]);

  const allNavLeaves = useMemo<CrmNavLeaf[]>(
    () => [
      ...CRM_TOP_NAV_ITEMS,
      ...CRM_TEAMSPACE_ROOT_MODULES,
      ...CRM_TEAMSPACE_FOLDERS.flatMap((f) => f.items),
      ...CRM_TEAMSPACE_BOTTOM_MODULES,
    ],
    []
  );

  const currentViewMeta = useMemo(() => {
    const leaf = allNavLeaves.find((l) => l.id === activeNavId);
    if (leaf) return { label: leaf.label, category: leaf.category };
    const extra = CRM_EXTRA_DEV_VIEWS[activeNavId];
    if (extra) return extra;
    return { label: 'Accueil', category: 'Général' };
  }, [activeNavId, allNavLeaves]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isCrmTutorialOpen) {
        if (isTeamspaceMenuOpen || isTeamspaceDropdownOpen) {
          setIsTeamspaceMenuOpen(false);
          setIsTeamspaceDropdownOpen(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, isCrmTutorialOpen, isTeamspaceMenuOpen, isTeamspaceDropdownOpen]);

  return (
    <div
      style={{
        position: 'fixed',
        top: 64,
        left: 16,
        right: 16,
        bottom: 94,
        zIndex: 65,
        borderRadius: 20,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'row',
        backgroundColor: isDark ? '#111624' : '#F3F5F9',
        border: isDark ? '1px solid rgba(255, 255, 255, 0.14)' : '1px solid rgba(15, 23, 42, 0.1)',
        boxShadow: isDark
          ? '0 28px 70px rgba(0, 0, 0, 0.72), inset 0 1px 0 rgba(255, 255, 255, 0.14)'
          : '0 26px 65px rgba(15, 23, 42, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.95)',
        fontFamily: 'var(--alter-font-sans)',
        animation: 'alterPageFadeIn 0.22s cubic-bezier(0.16, 1, 0.3, 1)',
      }}
      onClick={() => {
        if (isTeamspaceMenuOpen) setIsTeamspaceMenuOpen(false);
        if (isTeamspaceDropdownOpen) setIsTeamspaceDropdownOpen(false);
      }}
    >
      <CrmSidebar
        theme={theme}
        activeNavId={activeNavId}
        onSelectNav={setActiveNavId}
        teamspaces={teamspaces}
        selectedTeamspace={selectedTeamspace}
        onSelectTeamspace={setSelectedTeamspace}
        isTeamspaceDropdownOpen={isTeamspaceDropdownOpen}
        setIsTeamspaceDropdownOpen={setIsTeamspaceDropdownOpen}
        isTeamspaceMenuOpen={isTeamspaceMenuOpen}
        setIsTeamspaceMenuOpen={setIsTeamspaceMenuOpen}
      />

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'hidden' }}>
        <header
          id="alter-crm-topbar"
          style={{
            height: 52,
            padding: '0 20px',
            backgroundColor: isDark ? '#151B2E' : '#ffffff',
            borderBottom: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid #e2e8f0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <h1 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: 'var(--alter-text-primary)' }}>
              {currentViewMeta.label}
            </h1>
            {activeNavId !== 'home' && (
              <span
                style={{
                  fontSize: 10.5,
                  fontWeight: 700,
                  padding: '2px 8px',
                  borderRadius: 9999,
                  backgroundColor: 'rgba(255, 107, 0, 0.12)',
                  color: '#FF6B00',
                }}
              >
                En développement
              </span>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center', width: 210 }}>
              <svg
                viewBox="0 0 24 24"
                width="13"
                height="13"
                fill="none"
                stroke={isDark ? '#94A3B8' : '#64748B'}
                strokeWidth="2"
                style={{ position: 'absolute', left: 10 }}
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="text"
                value={recordSearch}
                onChange={(e) => setRecordSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && recordSearch.trim()) setActiveNavId('crm-signals');
                }}
                placeholder="Rechercher des dossiers..."
                style={{
                  width: '100%',
                  height: 32,
                  borderRadius: 8,
                  padding: '0 10px 0 30px',
                  backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : '#F1F5F9',
                  border: isDark ? '1px solid rgba(255,255,255,0.1)' : '1px solid transparent',
                  color: 'var(--alter-text-primary)',
                  fontSize: 12,
                  outline: 'none',
                }}
              />
            </div>

            <button
              type="button"
              title="Création rapide"
              onClick={() => setActiveNavId('quick-create')}
              style={{
                width: 30,
                height: 30,
                borderRadius: 8,
                border: '1.5px solid #4F46E5',
                backgroundColor: isDark ? 'rgba(79,70,229,0.16)' : '#EEF2FF',
                color: isDark ? '#A5B4FC' : '#4338CA',
                fontSize: 17,
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                lineHeight: 1,
              }}
            >
              +
            </button>

            <button
              type="button"
              onClick={() => setIsCrmTutorialOpen(true)}
              title="Afficher le tutoriel CRM"
              style={{
                height: 30,
                padding: '0 10px',
                borderRadius: 8,
                border: '1px solid rgba(255, 107, 0, 0.35)',
                backgroundColor: 'rgba(255, 107, 0, 0.1)',
                color: '#FF6B00',
                fontSize: 11.5,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              ? Tutoriel
            </button>

            <button
              type="button"
              title="Notifications CRM"
              onClick={() => setActiveNavId('crm-notifications')}
              style={{
                width: 30,
                height: 30,
                borderRadius: 8,
                border: 'none',
                backgroundColor: 'transparent',
                color: isDark ? '#CBD5E1' : '#475569',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
            </button>

            <button
              type="button"
              title="Agenda commercial"
              onClick={() => setActiveNavId('crm-calendar')}
              style={{
                width: 30,
                height: 30,
                borderRadius: 8,
                border: 'none',
                backgroundColor: 'transparent',
                color: isDark ? '#CBD5E1' : '#475569',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="4" width="18" height="18" rx="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
            </button>

            <button
              type="button"
              title="Paramètres du CRM"
              onClick={() => setActiveNavId('crm-settings')}
              style={{
                width: 30,
                height: 30,
                borderRadius: 8,
                border: 'none',
                backgroundColor: 'transparent',
                color: isDark ? '#CBD5E1' : '#475569',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
              </svg>
            </button>

            <button
              type="button"
              onClick={onClose}
              title="Fermer l’application CRM"
              style={{
                width: 30,
                height: 30,
                borderRadius: 8,
                border: isDark ? '1px solid rgba(255,255,255,0.12)' : '1px solid #cbd5e1',
                backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : '#f8fafc',
                color: 'var(--alter-text-primary)',
                fontSize: 14,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              ✕
            </button>
          </div>
        </header>

        <main
          id="alter-crm-workspace"
          style={{ flex: 1, overflowY: 'auto', padding: '18px 22px', display: 'flex', flexDirection: 'column' }}
        >
          {activeNavId === 'home' ? (
            <CrmHomeDashboard
              theme={theme}
              workspaceId={workspaceId}
              userName={userName}
              onSelectFeature={setActiveNavId}
            />
          ) : (
            <CrmEmptyDevState
              theme={theme}
              title={currentViewMeta.label}
              category={currentViewMeta.category}
              onBackHome={() => setActiveNavId('home')}
            />
          )}
        </main>
      </div>

      <CrmTutorialOverlay
        theme={theme}
        isOpen={isCrmTutorialOpen}
        onClose={() => setIsCrmTutorialOpen(false)}
      />
    </div>
  );
};

export default CrmView;
