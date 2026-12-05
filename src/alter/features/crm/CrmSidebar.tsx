import React, { useMemo, useState } from 'react';
import { ALTER_ASSETS } from '../../assets/assetRegistry';
import {
  CRM_TEAMSPACE_BOTTOM_MODULES,
  CRM_TEAMSPACE_FOLDERS,
  CRM_TEAMSPACE_ROOT_MODULES,
  CRM_TOP_NAV_ITEMS,
} from '../../mocks/crm.mock';
import type { CrmTeamspace, ThemeMode } from '../../types';
import { CrmNavIcon } from './CrmNavIcon';

interface CrmSidebarProps {
  theme: ThemeMode;
  activeNavId: string;
  onSelectNav: (navId: string) => void;
  teamspaces: CrmTeamspace[];
  selectedTeamspace: CrmTeamspace;
  onSelectTeamspace: (ts: CrmTeamspace) => void;
  isTeamspaceDropdownOpen: boolean;
  setIsTeamspaceDropdownOpen: React.Dispatch<React.SetStateAction<boolean>>;
  isTeamspaceMenuOpen: boolean;
  setIsTeamspaceMenuOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

export const CrmSidebar: React.FC<CrmSidebarProps> = ({
  theme,
  activeNavId,
  onSelectNav,
  teamspaces,
  selectedTeamspace,
  onSelectTeamspace,
  isTeamspaceDropdownOpen,
  setIsTeamspaceDropdownOpen,
  isTeamspaceMenuOpen,
  setIsTeamspaceMenuOpen,
}) => {
  const isDark = theme === 'dark';
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [sidebarSearch, setSidebarSearch] = useState('');
  const [expandedFolders, setExpandedFolders] = useState<Record<string, boolean>>({
    'folder-sales': true,
    'folder-sales-activities': true,
    'folder-inventory': true,
  });

  const query = sidebarSearch.trim().toLowerCase();

  const filteredRootModules = useMemo(
    () => CRM_TEAMSPACE_ROOT_MODULES.filter((m) => !query || m.label.toLowerCase().includes(query)),
    [query]
  );

  const filteredBottomModules = useMemo(
    () => CRM_TEAMSPACE_BOTTOM_MODULES.filter((m) => !query || m.label.toLowerCase().includes(query)),
    [query]
  );

  const filteredFolders = useMemo(
    () =>
      CRM_TEAMSPACE_FOLDERS.map((folder) => ({
        ...folder,
        items: folder.items.filter(
          (it) => !query || it.label.toLowerCase().includes(query) || folder.label.toLowerCase().includes(query)
        ),
      })).filter((folder) => !query || folder.items.length > 0 || folder.label.toLowerCase().includes(query)),
    [query]
  );

  return (
    <aside
      style={{
        width: isCollapsed ? 68 : 248,
        backgroundColor: isDark ? '#0D1322' : '#1E2A45',
        color: '#E2E8F0',
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0,
        borderRight: '1px solid rgba(255, 255, 255, 0.08)',
        transition: 'width 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
        userSelect: 'none',
        position: 'relative',
        zIndex: 30,
        overflow: 'visible',
      }}
    >
      <div
        style={{
          height: 52,
          padding: '0 14px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 9, overflow: 'hidden' }}>
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: 8,
              background: 'linear-gradient(135deg, #2563EB 0%, #4F46E5 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <img
              src={ALTER_ASSETS.icons.profiles}
              alt="ALTER CRM"
              width={17}
              height={17}
              decoding="sync"
              style={{ width: 17, height: 17, filter: 'brightness(0) invert(1)' }}
            />
          </div>
          {!isCollapsed && (
            <span style={{ fontSize: 14, fontWeight: 800, color: '#ffffff', whiteSpace: 'nowrap' }}>
              ALTER CRM
            </span>
          )}
        </div>

        <button
          type="button"
          title={isCollapsed ? 'Déplier la barre latérale' : 'Réduire la barre latérale'}
          onClick={() => setIsCollapsed((p) => !p)}
          style={{
            width: 26,
            height: 26,
            borderRadius: 6,
            border: '1px solid rgba(255,255,255,0.12)',
            backgroundColor: 'rgba(255,255,255,0.04)',
            color: '#CBD5E1',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 12,
            flexShrink: 0,
          }}
        >
          {isCollapsed ? '→' : '←'}
        </button>
      </div>

      <div
        id="alter-crm-sidebar-global"
        style={{
          padding: '10px 8px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
        }}
      >
        {CRM_TOP_NAV_ITEMS.map((item) => {
          const active = activeNavId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectNav(item.id)}
              title={item.label}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: isCollapsed ? 'center' : 'flex-start',
                gap: 10,
                padding: isCollapsed ? '8px' : '8px 10px',
                borderRadius: 8,
                border: 'none',
                backgroundColor: active ? 'rgba(255, 255, 255, 0.14)' : 'transparent',
                color: active ? '#ffffff' : '#CBD5E1',
                fontSize: 12.5,
                fontWeight: active ? 700 : 500,
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              <CrmNavIcon type={item.icon} active={active} />
              {!isCollapsed && <span>{item.label}</span>}
            </button>
          );
        })}
      </div>

      <div
        id="alter-crm-sidebar-teamspace"
        style={{
          flex: 1,
          minHeight: 0,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'visible',
          position: 'relative',
        }}
      >
        {!isCollapsed && (
          <div style={{ padding: '12px 10px 8px', position: 'relative' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsTeamspaceMenuOpen(false);
                  setIsTeamspaceDropdownOpen((p) => !p);
                }}
                style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  background: 'none',
                  border: 'none',
                  padding: '2px 4px',
                  color: '#ffffff',
                  cursor: 'pointer',
                  textAlign: 'left',
                  minWidth: 0,
                }}
              >
                <span
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: 6,
                    backgroundColor: selectedTeamspace.color,
                    color: '#ffffff',
                    fontSize: 10.5,
                    fontWeight: 800,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {selectedTeamspace.code}
                </span>
                <span style={{ fontSize: 12.5, fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {selectedTeamspace.name}
                </span>
                <span style={{ fontSize: 10, color: '#94A3B8', flexShrink: 0 }}>▾</span>
              </button>

              <button
                type="button"
                title="Options de l’espace d’équipe"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsTeamspaceDropdownOpen(false);
                  setIsTeamspaceMenuOpen((p) => !p);
                }}
                style={{
                  width: 26,
                  height: 24,
                  borderRadius: 6,
                  border: 'none',
                  backgroundColor: isTeamspaceMenuOpen ? 'rgba(255,255,255,0.16)' : 'transparent',
                  color: '#CBD5E1',
                  cursor: 'pointer',
                  fontWeight: 800,
                  flexShrink: 0,
                }}
              >
                ⋯
              </button>
            </div>

            {isTeamspaceDropdownOpen && (
              <div
                onClick={(e) => e.stopPropagation()}
                style={{
                  position: 'absolute',
                  top: 44,
                  left: 10,
                  right: 10,
                  zIndex: 40,
                  borderRadius: 10,
                  backgroundColor: isDark ? '#182034' : '#ffffff',
                  border: isDark ? '1px solid rgba(255,255,255,0.14)' : '1px solid #cbd5e1',
                  boxShadow: '0 14px 32px rgba(0, 0, 0, 0.35)',
                  padding: 6,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 2,
                }}
              >
                {teamspaces.map((ts) => (
                  <button
                    key={ts.id}
                    type="button"
                    onClick={() => {
                      onSelectTeamspace(ts);
                      setIsTeamspaceDropdownOpen(false);
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '7px 8px',
                      borderRadius: 7,
                      border: 'none',
                      backgroundColor:
                        selectedTeamspace.id === ts.id
                          ? isDark
                            ? 'rgba(255,107,0,0.18)'
                            : '#eff6ff'
                          : 'transparent',
                      color: 'var(--alter-text-primary)',
                      fontSize: 12,
                      fontWeight: selectedTeamspace.id === ts.id ? 700 : 500,
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <span
                      style={{
                        width: 20,
                        height: 20,
                        borderRadius: 5,
                        backgroundColor: ts.color,
                        color: '#fff',
                        fontSize: 9.5,
                        fontWeight: 800,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {ts.code}
                    </span>
                    <span>{ts.name}</span>
                  </button>
                ))}
              </div>
            )}

            {isTeamspaceMenuOpen && (
              <div
                onClick={(e) => e.stopPropagation()}
                style={{
                  position: 'absolute',
                  top: 42,
                  left: 204,
                  width: 224,
                  zIndex: 80,
                  borderRadius: 10,
                  backgroundColor: isDark ? '#182034' : '#ffffff',
                  border: isDark ? '1px solid rgba(255,255,255,0.16)' : '1px solid #cbd5e1',
                  boxShadow: '0 16px 36px rgba(0, 0, 0, 0.38)',
                  padding: '6px 0',
                }}
              >
                {[
                  { id: 'new-teamspace', label: '+ Nouvel espace d’équipe' },
                  { id: 'create-folder', label: 'Créer un dossier' },
                  { id: 'associate-modules', label: 'Associer des modules' },
                  { id: 'manage-teamspace', label: 'Gérer l’espace CRM', dividerTop: true },
                  { id: 'all-teamspaces', label: 'Voir tous les espaces' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setIsTeamspaceMenuOpen(false);
                      onSelectNav(opt.id);
                    }}
                    style={{
                      width: '100%',
                      padding: '8px 14px',
                      border: 'none',
                      borderTop: opt.dividerTop
                        ? isDark
                          ? '1px solid rgba(255,255,255,0.08)'
                          : '1px solid #e2e8f0'
                        : 'none',
                      backgroundColor: 'transparent',
                      color: isDark ? '#e2e8f0' : '#1e293b',
                      fontSize: 12.5,
                      fontWeight: 500,
                      textAlign: 'left',
                      cursor: 'pointer',
                    }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}

            <div style={{ marginTop: 10, position: 'relative', display: 'flex', alignItems: 'center' }}>
              <svg
                viewBox="0 0 24 24"
                width="13"
                height="13"
                fill="none"
                stroke="#94A3B8"
                strokeWidth="2"
                style={{ position: 'absolute', left: 9, pointerEvents: 'none' }}
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="text"
                value={sidebarSearch}
                onChange={(e) => setSidebarSearch(e.target.value)}
                placeholder="Rechercher"
                style={{
                  width: '100%',
                  height: 30,
                  borderRadius: 7,
                  padding: '0 8px 0 28px',
                  backgroundColor: 'rgba(255, 255, 255, 0.06)',
                  border: '1px solid rgba(255, 255, 255, 0.14)',
                  color: '#ffffff',
                  fontSize: 12,
                  outline: 'none',
                }}
              />
            </div>
          </div>
        )}

        <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '4px 8px 14px', display: 'flex', flexDirection: 'column', gap: 2 }}>
          {filteredRootModules.map((mod) => {
            const active = activeNavId === mod.id;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => onSelectNav(mod.id)}
                title={mod.label}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: isCollapsed ? 'center' : 'flex-start',
                  gap: 10,
                  padding: isCollapsed ? '8px' : '7px 10px',
                  borderRadius: 7,
                  border: 'none',
                  backgroundColor: active ? 'rgba(255, 255, 255, 0.14)' : 'transparent',
                  color: active ? '#ffffff' : '#CBD5E1',
                  fontSize: 12.5,
                  fontWeight: active ? 700 : 500,
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <CrmNavIcon type={mod.icon} active={active} />
                {!isCollapsed && <span>{mod.label}</span>}
              </button>
            );
          })}

          {filteredFolders.map((folder) => {
            const isExpanded = query ? true : !!expandedFolders[folder.id];
            return (
              <div key={folder.id} style={{ marginTop: 4 }}>
                <button
                  type="button"
                  onClick={() => setExpandedFolders((prev) => ({ ...prev, [folder.id]: !prev[folder.id] }))}
                  title={folder.label}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: isCollapsed ? 'center' : 'space-between',
                    padding: isCollapsed ? '8px' : '7px 10px',
                    borderRadius: 7,
                    border: 'none',
                    backgroundColor: 'transparent',
                    color: '#F1F5F9',
                    fontSize: 12.5,
                    fontWeight: 600,
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                    <svg viewBox="0 0 24 24" width="15" height="15" fill="#6366F1" stroke="#6366F1" strokeWidth="1.5" style={{ flexShrink: 0 }}>
                      <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
                    </svg>
                    {!isCollapsed && (
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {folder.label}
                      </span>
                    )}
                  </span>
                  {!isCollapsed && <span style={{ fontSize: 10, color: '#94A3B8' }}>{isExpanded ? '⌃' : '⌄'}</span>}
                </button>

                {isExpanded && !isCollapsed && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 1, paddingLeft: 14, marginTop: 2 }}>
                    {folder.items.map((sub) => {
                      const active = activeNavId === sub.id;
                      return (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() => onSelectNav(sub.id)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 9,
                            padding: '6px 10px',
                            borderRadius: 7,
                            border: 'none',
                            backgroundColor: active ? 'rgba(255, 255, 255, 0.14)' : 'transparent',
                            color: active ? '#ffffff' : '#CBD5E1',
                            fontSize: 12,
                            fontWeight: active ? 700 : 500,
                            cursor: 'pointer',
                            textAlign: 'left',
                          }}
                        >
                          <CrmNavIcon type={sub.icon} active={active} />
                          <span>{sub.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}

          {filteredBottomModules.map((mod) => {
            const active = activeNavId === mod.id;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => onSelectNav(mod.id)}
                title={mod.label}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: isCollapsed ? 'center' : 'flex-start',
                  gap: 10,
                  padding: isCollapsed ? '8px' : '7px 10px',
                  borderRadius: 7,
                  border: 'none',
                  backgroundColor: active ? 'rgba(255, 255, 255, 0.14)' : 'transparent',
                  color: active ? '#ffffff' : '#CBD5E1',
                  fontSize: 12.5,
                  fontWeight: active ? 700 : 500,
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <CrmNavIcon type={mod.icon} active={active} />
                {!isCollapsed && <span>{mod.label}</span>}
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
};
