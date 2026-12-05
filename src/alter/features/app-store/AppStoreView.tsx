import React, { useEffect, useMemo, useState } from 'react';
import { AlterWiiAppIcon } from '../../components/AlterAppIcons';
import { AlterCtaButton } from '../../components/AlterUiComponents';
import { STORE_APPLICATIONS } from '../../mocks/appsCatalog.mock';
import type { AppStatusFilter, StoreAppItem, ThemeMode } from '../../types';

export interface AppStoreViewProps {
  theme: ThemeMode;
  catalog?: StoreAppItem[];
  onClose: () => void;
  onOpenApp?: (appId: string) => void;
  uninstalledAppIds?: string[];
  installedExtraAppIds?: string[];
  dockItemIds?: string[];
  onToggleDockPin?: (appId: string) => void;
  onInstallApp: (appId: string) => Promise<void>;
  onUninstallApp: (appId: string) => Promise<void>;
}

export const AppStoreView: React.FC<AppStoreViewProps> = ({
  theme,
  catalog = STORE_APPLICATIONS,
  onClose,
  onOpenApp,
  uninstalledAppIds = [],
  installedExtraAppIds = [],
  dockItemIds = [],
  onToggleDockPin,
  onInstallApp,
  onUninstallApp,
}) => {
  const isDark = theme === 'dark';

  const [appStatusFilter, setAppStatusFilter] = useState<AppStatusFilter>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('Tous');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'popular' | 'name' | 'installed'>('popular');
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);
  const [isExpandedDescription, setIsExpandedDescription] = useState<boolean>(false);
  const [installingAppId, setInstallingAppId] = useState<string | null>(null);

  // Dérive l'état installé sans dupliquer le catalogue dans un second useState
  const apps = useMemo<StoreAppItem[]>(
    () =>
      catalog.map((app) => ({
        ...app,
        installed: uninstalledAppIds.includes(app.id)
          ? false
          : installedExtraAppIds.includes(app.id) || app.installed,
      })),
    [catalog, installedExtraAppIds, uninstalledAppIds]
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const baseAppsByStatus = useMemo(() => {
    if (appStatusFilter === 'installed') return apps.filter((a) => a.installed);
    if (appStatusFilter === 'available') return apps.filter((a) => !a.installed);
    return apps;
  }, [apps, appStatusFilter]);

  const categories = useMemo(() => {
    const uniqueCats = Array.from(new Set(baseAppsByStatus.map((a) => a.category)));
    return [
      { id: 'Tous', name: 'Toutes les catégories', count: baseAppsByStatus.length },
      ...uniqueCats.map((cat) => ({
        id: cat,
        name: cat,
        count: baseAppsByStatus.filter((a) => a.category === cat).length,
      })),
    ];
  }, [baseAppsByStatus]);

  const filteredApps = useMemo(() => {
    const cleanQ = searchQuery.trim().toLowerCase();
    const result = baseAppsByStatus.filter((app) => {
      const matchesCat = selectedCategory === 'Tous' || app.category === selectedCategory;
      const matchesSearch =
        !cleanQ ||
        app.name.toLowerCase().includes(cleanQ) ||
        app.subtitle.toLowerCase().includes(cleanQ) ||
        app.category.toLowerCase().includes(cleanQ);
      return matchesCat && matchesSearch;
    });

    if (sortBy === 'popular') result.sort((a, b) => b.rating - a.rating);
    else if (sortBy === 'name') result.sort((a, b) => a.name.localeCompare(b.name));
    else if (sortBy === 'installed') result.sort((a, b) => (b.installed ? 1 : 0) - (a.installed ? 1 : 0));

    return result;
  }, [baseAppsByStatus, selectedCategory, searchQuery, sortBy]);

  const selectedApp = useMemo(() => apps.find((a) => a.id === selectedAppId) || null, [apps, selectedAppId]);

  const handleToggleInstallAsync = async (app: StoreAppItem) => {
    if (installingAppId) return;
    setInstallingAppId(app.id);
    try {
      if (app.installed) await onUninstallApp(app.id);
      else await onInstallApp(app.id);
    } finally {
      setInstallingAppId(null);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 65,
        backgroundColor: isDark ? '#0f111a' : '#f8fafc',
        backgroundImage: isDark
          ? 'radial-gradient(circle, rgba(255, 255, 255, 0.08) 1px, transparent 1px)'
          : 'radial-gradient(circle, rgba(0, 0, 0, 0.08) 1px, transparent 1px)',
        backgroundSize: '24px 24px',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        color: 'var(--alter-text-primary)',
        animation: 'alterPageFadeIn 0.22s cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      <button
        type="button"
        onClick={onClose}
        title="Fermer le magasin d'applications (Échap)"
        style={{
          position: 'fixed',
          top: 16,
          right: 20,
          zIndex: 80,
          width: 34,
          height: 34,
          borderRadius: '50%',
          backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.05)',
          border: isDark ? '1px solid rgba(255, 255, 255, 0.12)' : '1px solid rgba(0, 0, 0, 0.08)',
          color: 'var(--alter-text-primary)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          fontSize: 16,
          fontWeight: 700,
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
        }}
      >
        ✕
      </button>

      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        <aside
          style={{
            width: 240,
            borderRight: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid rgba(0, 0, 0, 0.06)',
            backgroundColor: isDark ? 'rgba(18, 21, 32, 0.85)' : 'rgba(255, 255, 255, 0.88)',
            display: 'flex',
            flexDirection: 'column',
            overflowY: 'auto',
            padding: '70px 14px 24px',
            gap: 4,
            flexShrink: 0,
          }}
        >
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '9px 14px',
                  borderRadius: 10,
                  border: 'none',
                  backgroundColor: isSelected
                    ? isDark
                      ? 'rgba(255, 107, 0, 0.22)'
                      : 'rgba(255, 107, 0, 0.12)'
                    : 'transparent',
                  color: isSelected ? '#FF6B00' : isDark ? '#cbd5e1' : '#334155',
                  fontWeight: isSelected ? 700 : 500,
                  fontSize: 13,
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <span>{cat.name}</span>
                <span style={{ fontSize: 11, opacity: 0.65 }}>{cat.count}</span>
              </button>
            );
          })}
        </aside>

        <main
          style={{
            flex: 1,
            padding: '70px 24px 30px',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14, flexWrap: 'wrap' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                padding: '3px',
                borderRadius: 12,
                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.05)',
                border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(0, 0, 0, 0.08)',
                gap: 3,
              }}
            >
              {[
                { id: 'all' as const, label: 'Toutes les applications métier' },
                { id: 'installed' as const, label: 'Applications installées' },
                { id: 'available' as const, label: 'Applications non installées' },
              ].map((tab) => {
                const active = appStatusFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setAppStatusFilter(tab.id);
                      setSelectedCategory('Tous');
                    }}
                    style={{
                      padding: '5px 12px',
                      borderRadius: 9,
                      border: 'none',
                      backgroundColor: active ? '#FF6B00' : 'transparent',
                      color: active ? '#ffffff' : isDark ? 'rgba(255, 255, 255, 0.7)' : '#64748b',
                      fontSize: 12,
                      fontWeight: active ? 700 : 500,
                      cursor: 'pointer',
                    }}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1, maxWidth: 380 }}>
              <div style={{ flex: 1, position: 'relative', display: 'flex', alignItems: 'center' }}>
                <svg
                  viewBox="0 0 24 24"
                  width="14"
                  height="14"
                  fill="none"
                  stroke={isDark ? '#94a3b8' : '#64748b'}
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ position: 'absolute', left: 10 }}
                >
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher une application..."
                  style={{
                    width: '100%',
                    height: 32,
                    borderRadius: 9,
                    padding: '0 10px 0 30px',
                    backgroundColor: isDark ? 'rgba(255, 255, 255, 0.06)' : '#ffffff',
                    border: isDark ? '1px solid rgba(255, 255, 255, 0.12)' : '1px solid rgba(0, 0, 0, 0.1)',
                    color: 'var(--alter-text-primary)',
                    fontSize: 12,
                    outline: 'none',
                  }}
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    style={{
                      position: 'absolute',
                      right: 8,
                      background: 'none',
                      border: 'none',
                      color: isDark ? '#94a3b8' : '#64748b',
                      cursor: 'pointer',
                      fontSize: 14,
                    }}
                  >
                    ×
                  </button>
                )}
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'popular' | 'name' | 'installed')}
                style={{
                  height: 32,
                  padding: '0 8px',
                  borderRadius: 9,
                  backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#ffffff',
                  border: isDark ? '1px solid rgba(255, 255, 255, 0.15)' : '1px solid rgba(0, 0, 0, 0.12)',
                  color: 'var(--alter-text-primary)',
                  fontSize: 11.5,
                  fontWeight: 600,
                  cursor: 'pointer',
                  outline: 'none',
                }}
              >
                <option value="popular">Plus populaires</option>
                <option value="name">Nom A-Z</option>
                <option value="installed">Déjà installés</option>
              </select>
            </div>
          </div>

          {filteredApps.length === 0 ? (
            <div
              style={{
                padding: '60px 20px',
                textAlign: 'center',
                color: isDark ? '#94a3b8' : '#64748b',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <div style={{ fontSize: 15, fontWeight: 700 }}>Aucune application trouvée</div>
              <div style={{ fontSize: 12.5 }}>Essayez de modifier vos filtres ou vos termes de recherche.</div>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: 18 }}>
              {filteredApps.map((app) => {
                const isSelected = selectedAppId === app.id;
                return (
                  <div
                    key={app.id}
                    className="alter-store-card"
                    onClick={() => {
                      if (app.id !== selectedAppId) {
                        setSelectedAppId(app.id);
                        setIsExpandedDescription(false);
                      }
                    }}
                    style={{
                      position: 'relative',
                      overflow: 'hidden',
                      borderRadius: 20,
                      backgroundColor: 'var(--alter-surface)',
                      border: isSelected
                        ? '1.5px solid #FF6B00'
                        : isDark
                          ? '1px solid rgba(255, 255, 255, 0.1)'
                          : '1px solid rgba(15, 23, 42, 0.08)',
                      boxShadow: isSelected
                        ? '0 0 0 1px #FF6B00, 0 14px 32px rgba(255, 107, 0, 0.2)'
                        : isDark
                          ? '0 10px 26px rgba(0, 0, 0, 0.32)'
                          : '0 8px 24px rgba(15, 23, 42, 0.05)',
                      display: 'flex',
                      flexDirection: 'column',
                      padding: '20px',
                      gap: 14,
                      minHeight: 216,
                      boxSizing: 'border-box',
                      cursor: 'pointer',
                    }}
                  >
                    <div
                      aria-hidden="true"
                      style={{
                        position: 'absolute',
                        top: -36,
                        right: -36,
                        width: 120,
                        height: 120,
                        borderRadius: '50%',
                        background: `radial-gradient(circle, ${app.accentColor}22 0%, transparent 70%)`,
                        pointerEvents: 'none',
                      }}
                    />

                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, position: 'relative' }}>
                      <AlterWiiAppIcon appId={app.id} iconSrc={app.iconSrc} theme={theme} size={60} isSelected={isSelected} />

                      {app.installed ? (
                        <span
                          style={{
                            fontSize: 10.5,
                            fontWeight: 700,
                            padding: '3px 9px',
                            borderRadius: 9999,
                            backgroundColor: 'rgba(16, 185, 129, 0.14)',
                            color: '#10B981',
                            border: '1px solid rgba(16, 185, 129, 0.3)',
                          }}
                        >
                          ✓ Installé
                        </span>
                      ) : (
                        <span
                          style={{
                            fontSize: 10.5,
                            fontWeight: 600,
                            padding: '3px 9px',
                            borderRadius: 9999,
                            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(15, 23, 42, 0.05)',
                            color: isDark ? '#94a3b8' : '#64748b',
                            border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid rgba(15, 23, 42, 0.07)',
                          }}
                        >
                          Disponible
                        </span>
                      )}
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 5, position: 'relative' }}>
                      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 }}>
                        <div
                          style={{
                            fontSize: 17,
                            fontWeight: 800,
                            letterSpacing: '-0.015em',
                            color: 'var(--alter-text-primary)',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {app.name}
                        </div>
                        <span style={{ fontSize: 11, fontWeight: 600, color: isDark ? '#94a3b8' : '#64748b', flexShrink: 0 }}>
                          {app.category}
                        </span>
                      </div>

                      <p
                        style={{
                          margin: 0,
                          fontSize: 12.5,
                          lineHeight: 1.48,
                          color: isDark ? 'rgba(255, 255, 255, 0.68)' : '#475569',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}
                      >
                        {app.subtitle}
                      </p>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginTop: 'auto',
                        paddingTop: 12,
                        borderTop: isDark ? '1px solid rgba(255, 255, 255, 0.07)' : '1px solid rgba(15, 23, 42, 0.07)',
                        fontSize: 11.5,
                        color: isDark ? '#94a3b8' : '#64748b',
                      }}
                    >
                      <span>{app.downloads} tél. · {app.size}</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span style={{ fontWeight: 700, color: '#FF6B00' }}>★ {app.rating}</span>
                        <span>v{app.version}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>

        <aside
          style={{
            width: 320,
            borderLeft: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid rgba(0, 0, 0, 0.06)',
            backgroundColor: isDark ? 'rgba(18, 21, 32, 0.9)' : 'rgba(255, 255, 255, 0.94)',
            display: 'flex',
            flexDirection: 'column',
            overflowY: 'auto',
            padding: '70px 20px 96px',
            boxSizing: 'border-box',
            flexShrink: 0,
          }}
        >
          {selectedApp ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, animation: 'fadeIn 0.16s ease' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <AlterWiiAppIcon appId={selectedApp.id} iconSrc={selectedApp.iconSrc} theme={theme} size={48} />
                  <div>
                    <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>{selectedApp.name}</h3>
                    <div style={{ fontSize: 11, color: isDark ? '#94a3b8' : '#64748b', marginTop: 2 }}>
                      {selectedApp.category} • v{selectedApp.version}
                    </div>
                  </div>
                </div>

                {selectedApp.installed && (
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 700,
                      padding: '2px 8px',
                      borderRadius: 9999,
                      backgroundColor: 'rgba(16, 185, 129, 0.15)',
                      color: '#10B981',
                      border: '1px solid rgba(16, 185, 129, 0.3)',
                    }}
                  >
                    ✓ Installé
                  </span>
                )}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {selectedApp.installed ? (
                  <>
                    <AlterCtaButton
                      theme={theme}
                      variant="primary"
                      size="md"
                      onAsyncClick={async () => onOpenApp?.(selectedApp.id)}
                      style={{ width: '100%' }}
                    >
                      Ouvrir l'application
                    </AlterCtaButton>

                    {onToggleDockPin && (
                      <button
                        type="button"
                        onClick={() => onToggleDockPin(selectedApp.id)}
                        style={{
                          width: '100%',
                          height: 34,
                          borderRadius: 10,
                          border: isDark ? '1px solid rgba(255, 255, 255, 0.12)' : '1px solid #e2e8f0',
                          backgroundColor: dockItemIds.includes(selectedApp.id)
                            ? 'rgba(255, 107, 0, 0.12)'
                            : isDark
                              ? 'rgba(255, 255, 255, 0.04)'
                              : '#f8fafc',
                          color: dockItemIds.includes(selectedApp.id)
                            ? '#FF6B00'
                            : isDark
                              ? '#cbd5e1'
                              : '#334155',
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        {dockItemIds.includes(selectedApp.id)
                          ? 'Retirer de la barre inférieure'
                          : 'Épingler à la barre inférieure'}
                      </button>
                    )}

                    <AlterCtaButton
                      theme={theme}
                      variant="danger"
                      size="sm"
                      loading={installingAppId === selectedApp.id}
                      loadingText="Désinstallation..."
                      onAsyncClick={() => handleToggleInstallAsync(selectedApp)}
                      style={{ width: '100%' }}
                    >
                      Désinstaller
                    </AlterCtaButton>
                  </>
                ) : (
                  <AlterCtaButton
                    theme={theme}
                    variant="success"
                    size="md"
                    loading={installingAppId === selectedApp.id}
                    loadingText="Installation en cours..."
                    onAsyncClick={() => handleToggleInstallAsync(selectedApp)}
                    style={{ width: '100%' }}
                  >
                    + Installer l'application
                  </AlterCtaButton>
                )}
              </div>

              <div
                style={{
                  padding: '12px 14px',
                  borderRadius: 12,
                  backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : '#f8fafc',
                  border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #e2e8f0',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', color: isDark ? '#94a3b8' : '#64748b' }}>
                  Description
                </div>
                <p style={{ margin: 0, fontSize: 12, lineHeight: 1.55, color: isDark ? 'rgba(255, 255, 255, 0.85)' : '#334155' }}>
                  {selectedApp.subtitle}.
                  {isExpandedDescription && (
                    <span style={{ display: 'block', marginTop: 6, color: isDark ? 'rgba(255, 255, 255, 0.65)' : '#64748b' }}>
                      {selectedApp.description}
                    </span>
                  )}
                </p>
                <button
                  type="button"
                  onClick={() => setIsExpandedDescription((prev) => !prev)}
                  style={{
                    alignSelf: 'flex-start',
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    marginTop: 2,
                    color: '#FF6B00',
                    fontSize: 11.5,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {isExpandedDescription ? 'Afficher moins' : 'En savoir plus'}
                </button>
              </div>

              <div
                style={{
                  padding: '12px 14px',
                  borderRadius: 12,
                  backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : '#f8fafc',
                  border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #e2e8f0',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, 1fr)',
                  gap: 12,
                  fontSize: 11,
                }}
              >
                <div>
                  <div style={{ color: isDark ? '#94a3b8' : '#64748b' }}>Téléchargements</div>
                  <div style={{ fontWeight: 800, fontSize: 13, marginTop: 2 }}>{selectedApp.downloads}</div>
                </div>
                <div>
                  <div style={{ color: isDark ? '#94a3b8' : '#64748b' }}>Évaluations</div>
                  <div style={{ fontWeight: 800, fontSize: 13, marginTop: 2, color: '#FF6B00' }}>
                    ★ {selectedApp.rating} ({selectedApp.reviewsCount})
                  </div>
                </div>
                <div>
                  <div style={{ color: isDark ? '#94a3b8' : '#64748b' }}>Taille de l'application</div>
                  <div style={{ fontWeight: 700, marginTop: 2 }}>{selectedApp.size}</div>
                </div>
                <div>
                  <div style={{ color: isDark ? '#94a3b8' : '#64748b' }}>Version</div>
                  <div style={{ fontWeight: 700, marginTop: 2 }}>v{selectedApp.version}</div>
                </div>
                <div style={{ gridColumn: 'span 2' }}>
                  <div style={{ color: isDark ? '#94a3b8' : '#64748b' }}>Type d'application</div>
                  <div style={{ fontWeight: 700, marginTop: 2, color: '#FF6B00' }}>Application Métier</div>
                </div>
              </div>
            </div>
          ) : (
            <div
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
                color: isDark ? 'rgba(255, 255, 255, 0.45)' : '#94a3b8',
                gap: 8,
                padding: '0 24px',
              }}
            >
              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--alter-text-primary)' }}>
                Sélectionnez une application
              </div>
              <div style={{ fontSize: 11.5, maxWidth: 220, lineHeight: 1.45 }}>
                Cliquez sur une carte pour explorer ses fonctionnalités et gérer son installation.
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};

export default AppStoreView;
