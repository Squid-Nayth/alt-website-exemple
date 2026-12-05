import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ALTER_ASSETS } from '../../assets/assetRegistry';
import type { ThemeMode } from '../../types';

interface SearchResultItem {
  id: string;
  title: string;
  subtitle?: string;
  category: string;
  type: 'app' | 'action' | 'platform' | 'user';
  iconSrc?: string;
  badge?: string;
  badgeColor?: string;
  action: () => void;
}

export interface AlterSpotlightSearchProps {
  theme: ThemeMode;
  workspaceName: string;
  onClose: () => void;
  onSelectAction: (message: string) => void;
  onOpenApp: (appId: string) => void;
  onOpenAi: () => void;
  onOpenAppStore?: () => void;
  onOpenStatus?: () => void;
  onToggleTheme?: () => void;
  onLogout: () => void;
}

export const AlterSpotlightSearch: React.FC<AlterSpotlightSearchProps> = ({
  theme,
  workspaceName,
  onClose,
  onSelectAction,
  onOpenApp,
  onOpenAi,
  onOpenAppStore,
  onOpenStatus,
  onToggleTheme,
  onLogout,
}) => {
  const isDark = theme === 'dark';
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const { icons } = ALTER_ASSETS;

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const items = useMemo<SearchResultItem[]>(
    () => [
      {
        id: 'crm',
        title: 'CRM',
        subtitle: 'Tableau de bord des opportunités et gestion commerciale',
        category: 'Applications',
        type: 'app',
        iconSrc: icons.profiles,
        action: () => {
          onOpenApp('crm');
          onSelectAction('Application CRM ouverte');
        },
      },
      {
        id: 'helpdesk',
        title: 'HelpDesk',
        subtitle: 'Tableau de bord des tickets et assistance client',
        category: 'Applications',
        type: 'app',
        iconSrc: icons.contactUs,
        action: () => {
          onOpenApp('helpdesk');
          onSelectAction('Support HelpDesk ouvert');
        },
      },
      {
        id: 'contacts',
        title: 'Contact',
        subtitle: 'Carnet d’adresses centralisé et fiches unifiées',
        category: 'Applications',
        type: 'app',
        iconSrc: icons.contact,
        action: () => {
          onOpenApp('contacts');
          onSelectAction('Contacts ouverts');
        },
      },
      {
        id: 'calendrier',
        title: 'Calendrier',
        subtitle: 'Agenda d’entreprise, réunions et synchronisations',
        category: 'Applications',
        type: 'app',
        iconSrc: icons.calendar,
        action: () => {
          onOpenApp('calendrier');
          onSelectAction('Application Calendrier ouverte');
        },
      },
      {
        id: 'automatisation',
        title: 'Automatisation',
        subtitle: 'Workflows sans code, triggers et scénarios connectés',
        category: 'Applications',
        type: 'app',
        iconSrc: icons.centralizedNetwork,
        action: () => {
          onOpenApp('automatisation');
          onSelectAction('Automatisation ouverte');
        },
      },
      {
        id: 'apps',
        title: 'Gestion des applications',
        subtitle: 'Catalogue et gouvernance des applications métier',
        category: 'Applications',
        type: 'app',
        iconSrc: icons.apps,
        action: () => {
          if (onOpenAppStore) onOpenAppStore();
          else onSelectAction('Gestion des applications ouverte');
        },
      },
      {
        id: 'parametres',
        title: 'Paramètres',
        subtitle: 'Configuration système, sécurité et droits d’accès',
        category: 'Applications',
        type: 'app',
        iconSrc: icons.settings,
        action: () => {
          onOpenApp('parametres');
          onSelectAction('Paramètres ouverts');
        },
      },
      {
        id: 'assistant-ia',
        title: 'Assistant IA ALTER',
        subtitle: 'Poser une question à votre assistant orbe IA',
        category: 'Actions Rapides',
        type: 'action',
        badge: 'IA',
        badgeColor: '#FF6B00',
        action: () => {
          onOpenAi();
          onSelectAction('Assistant IA ALTER ouvert');
        },
      },
      {
        id: 'theme',
        title: isDark ? 'Passer en mode clair' : 'Passer en mode sombre',
        subtitle: 'Basculer l’apparence jour / nuit de l’interface',
        category: 'Actions Rapides',
        type: 'action',
        badge: isDark ? 'Clair' : 'Sombre',
        badgeColor: '#F59E0B',
        action: () => {
          onToggleTheme?.();
          onSelectAction(`Thème ${isDark ? 'clair' : 'sombre'} activé`);
        },
      },
      {
        id: 'serveur-de01',
        title: 'Serveur DE-001 (Bratwurst)',
        subtitle: 'EU-Central • Statut 100% opérationnel • 18ms',
        category: 'Plateforme',
        type: 'platform',
        badge: 'DE-01',
        badgeColor: '#10B981',
        action: () => {
          if (onOpenStatus) onOpenStatus();
          else onSelectAction('Serveur DE-001 vérifié');
        },
      },
      {
        id: 'serveur-de02',
        title: 'Serveur DE-002 (Currywurst)',
        subtitle: 'EU-Central • Statut 99.9% opérationnel • Sauvegarde active',
        category: 'Plateforme',
        type: 'platform',
        badge: 'DE-02',
        badgeColor: '#10B981',
        action: () => {
          if (onOpenStatus) onOpenStatus();
          else onSelectAction('Serveur DE-002 vérifié');
        },
      },
      {
        id: 'user-acme',
        title: 'Client Acme Corp (New Jersey)',
        subtitle: 'Client Entreprise • 3 contacts actifs',
        category: 'Utilisateurs & Clients',
        type: 'user',
        badge: 'Client',
        badgeColor: '#0284C7',
        action: () => onSelectAction('Fiche client Acme Corp ouverte'),
      },
      {
        id: 'user-nova',
        title: 'Client Nova Ltd',
        subtitle: 'Partenaire technologique • Compte certifié',
        category: 'Utilisateurs & Clients',
        type: 'user',
        badge: 'Client',
        badgeColor: '#0284C7',
        action: () => onSelectAction('Fiche Nova Ltd ouverte'),
      },
      {
        id: 'logout',
        title: 'Se déconnecter',
        subtitle: `Fermer la session actuelle (${workspaceName})`,
        category: 'Actions Rapides',
        type: 'action',
        badge: 'Session',
        badgeColor: '#EF4444',
        action: () => onLogout(),
      },
    ],
    [icons, isDark, onLogout, onOpenAi, onOpenApp, onOpenAppStore, onOpenStatus, onSelectAction, onToggleTheme, workspaceName]
  );

  const hasQuery = query.trim().length > 0;
  const cleanQ = query.trim().toLowerCase();

  const results = useMemo(
    () =>
      hasQuery
        ? items.filter(
            (item) =>
              item.title.toLowerCase().includes(cleanQ) ||
              (item.subtitle && item.subtitle.toLowerCase().includes(cleanQ)) ||
              item.category.toLowerCase().includes(cleanQ) ||
              item.type.toLowerCase().includes(cleanQ)
          )
        : [],
    [cleanQ, hasQuery, items]
  );

  const handleSelect = (item: SearchResultItem) => {
    item.action();
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown' && hasQuery && results.length > 0) {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === 'ArrowUp' && hasQuery && results.length > 0) {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (hasQuery && results.length > 0 && results[selectedIndex]) {
        handleSelect(results[selectedIndex]);
      } else if (hasQuery) {
        onSelectAction(`Recherche « ${query} » terminée`);
        onClose();
      }
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 120,
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        paddingTop: '16vh',
        backgroundColor: isDark ? 'rgba(0, 0, 0, 0.45)' : 'rgba(15, 23, 42, 0.25)',
        animation: 'fadeIn 0.14s ease-out',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Recherche rapide ALTER"
        style={{
          width: 580,
          maxWidth: 'calc(100vw - 32px)',
          borderRadius: hasQuery ? 20 : 9999,
          backgroundColor: isDark ? '#161924' : '#ffffff',
          border: isDark ? '1px solid rgba(255, 255, 255, 0.14)' : '1px solid rgba(0, 0, 0, 0.12)',
          boxShadow: isDark ? '0 25px 60px rgba(0, 0, 0, 0.65)' : '0 20px 45px rgba(0, 20, 60, 0.18)',
          padding: hasQuery ? '14px 18px 14px' : '6px 16px',
          animation: 'fadeInScale 0.16s cubic-bezier(0.16, 1, 0.3, 1)',
          display: 'flex',
          flexDirection: 'column',
          boxSizing: 'border-box',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, height: hasQuery ? 42 : 46, padding: '0 4px' }}>
          <svg
            viewBox="0 0 24 24"
            width="20"
            height="20"
            fill="none"
            stroke={isDark ? '#94a3b8' : '#64748b'}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ flexShrink: 0 }}
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>

          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Rechercher..."
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              fontSize: 15,
              fontWeight: 500,
              color: 'var(--alter-text-primary)',
            }}
          />

          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
            {hasQuery && (
              <button
                type="button"
                onClick={() => setQuery('')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: isDark ? '#94a3b8' : '#64748b',
                  fontSize: 16,
                  cursor: 'pointer',
                  padding: '0 4px',
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                }}
                title="Effacer la recherche"
              >
                ×
              </button>
            )}
            <span
              onClick={onClose}
              title="Fermer la recherche (Échap)"
              style={{
                fontSize: 10.5,
                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, monospace',
                padding: '2px 7px',
                borderRadius: 5,
                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
                color: isDark ? '#94a3b8' : '#64748b',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              ESC
            </span>
          </div>
        </div>

        {hasQuery && (
          <div
            style={{
              marginTop: 12,
              paddingTop: 10,
              borderTop: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid rgba(0, 0, 0, 0.06)',
              maxHeight: 300,
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: 4,
            }}
          >
            {results.length > 0 ? (
              results.map((item, index) => {
                const isSelected = index === selectedIndex;
                return (
                  <div
                    key={item.id}
                    onClick={() => handleSelect(item)}
                    onMouseEnter={() => setSelectedIndex(index)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '8px 12px',
                      borderRadius: 12,
                      cursor: 'pointer',
                      backgroundColor: isSelected
                        ? isDark
                          ? 'rgba(255, 107, 0, 0.22)'
                          : 'rgba(255, 107, 0, 0.1)'
                        : 'transparent',
                      border: isSelected
                        ? isDark
                          ? '1px solid rgba(255, 107, 0, 0.45)'
                          : '1px solid rgba(255, 107, 0, 0.25)'
                        : '1px solid transparent',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      {item.iconSrc ? (
                        <img
                          src={item.iconSrc}
                          alt=""
                          width={24}
                          height={24}
                          decoding="sync"
                          style={{ width: 24, height: 24, objectFit: 'contain', display: 'block' }}
                        />
                      ) : (
                        <div
                          style={{
                            width: 24,
                            height: 24,
                            borderRadius: 7,
                            backgroundColor: item.badgeColor || '#3B82F6',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#ffffff',
                            fontSize: 10,
                            fontWeight: 800,
                          }}
                        >
                          {item.badge ? item.badge[0] : '•'}
                        </div>
                      )}
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--alter-text-primary)' }}>
                          {item.title}
                        </div>
                        {item.subtitle && (
                          <div style={{ fontSize: 11, color: isDark ? '#94a3b8' : '#64748b', marginTop: 1 }}>
                            {item.subtitle}
                          </div>
                        )}
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span
                        style={{
                          fontSize: 10.5,
                          fontWeight: 600,
                          padding: '2px 7px',
                          borderRadius: 6,
                          backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.05)',
                          color: isDark ? '#cbd5e1' : '#64748b',
                        }}
                      >
                        {item.category}
                      </span>
                      {isSelected && (
                        <span
                          style={{
                            fontSize: 11,
                            color: '#FF6B00',
                            fontWeight: 800,
                            padding: '1px 5px',
                            borderRadius: 4,
                            backgroundColor: isDark ? 'rgba(255, 107, 0, 0.25)' : 'rgba(255, 107, 0, 0.12)',
                          }}
                        >
                          ↵ Entrée
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            ) : (
              <div style={{ padding: '20px 0', textAlign: 'center', fontSize: 13, color: isDark ? '#94a3b8' : '#64748b' }}>
                Aucun résultat pour « {query} »
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
