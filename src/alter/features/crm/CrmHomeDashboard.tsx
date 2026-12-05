import React, { useCallback, useEffect, useState } from 'react';
import { crmService } from '../../api/crm.service';
import { SkeletonAppView } from '../../components/AlterUiComponents';
import { IS_BACKEND_CONNECTED } from '../../config/env';
import { CRM_OPEN_TASKS, CRM_SALES_CLASSIC_SERIES } from '../../mocks/crm.mock';
import type { CrmDashboardPayload, ThemeMode } from '../../types';
import { CrmSalesChart } from './CrmSalesChart';

const INITIAL_MOCK_PAYLOAD: CrmDashboardPayload = {
  kpis: [
    { label: 'Mes affaires en cours', value: '272' },
    { label: 'Affaires non traitées', value: '304' },
    { label: 'Mes appels du jour', value: '0' },
    { label: 'Mes pistes', value: '120' },
  ],
  tasks: CRM_OPEN_TASKS,
  monthlySeries: CRM_SALES_CLASSIC_SERIES,
};

export const CrmHomeDashboard: React.FC<{
  theme: ThemeMode;
  workspaceId: string;
  userName: string;
  onSelectFeature: (id: string) => void;
}> = ({ theme, workspaceId, userName, onSelectFeature }) => {
  const isDark = theme === 'dark';
  const [homeVariant, setHomeVariant] = useState<'classic' | 'monthly'>('classic');
  const [taskPage, setTaskPage] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoading, setIsLoading] = useState(IS_BACKEND_CONNECTED);
  const [dashboard, setDashboard] = useState<CrmDashboardPayload>(INITIAL_MOCK_PAYLOAD);

  const loadDashboard = useCallback(
    async (variant: 'classic' | 'monthly') => {
      try {
        const data = await crmService.getDashboard(variant, workspaceId);
        setDashboard(data);
      } finally {
        setIsLoading(false);
      }
    },
    [workspaceId]
  );

  useEffect(() => {
    setTaskPage(0);
    loadDashboard(homeVariant);
  }, [homeVariant, loadDashboard]);

  const cardBg = isDark ? 'rgba(24, 30, 48, 0.85)' : '#ffffff';
  const cardBorder = isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #e2e8f0';
  const textPrimary = isDark ? '#f8fafc' : '#0f172a';
  const textMuted = isDark ? '#94a3b8' : '#64748b';

  const pageSize = 4;
  const visibleTasks = dashboard.tasks.slice(taskPage * pageSize, (taskPage + 1) * pageSize);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 10,
              backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : '#ffffff',
              border: cardBorder,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 6px rgba(15, 23, 42, 0.05)',
            }}
          >
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none">
              <polygon points="12 2 21 7 21 17 12 22 3 17 3 7" fill="#1E293B" />
              <circle cx="12" cy="12" r="3" fill="#ffffff" />
            </svg>
          </div>
          <h2 style={{ margin: 0, fontSize: 17.5, fontWeight: 700, color: textPrimary }}>
            Bienvenue {userName}
          </h2>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            title="Actualiser"
            onClick={async () => {
              setIsRefreshing(true);
              await loadDashboard(homeVariant);
              setTimeout(() => setIsRefreshing(false), 300);
            }}
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              border: 'none',
              backgroundColor: 'transparent',
              color: textMuted,
              cursor: 'pointer',
              fontSize: 16,
              transform: isRefreshing ? 'rotate(180deg)' : 'none',
              transition: 'transform 0.3s ease',
            }}
          >
            ↻
          </button>

          <select
            aria-label="Vue Accueil"
            value={homeVariant}
            onChange={(e) => setHomeVariant(e.target.value as 'classic' | 'monthly')}
            style={{
              height: 32,
              padding: '0 10px',
              borderRadius: 8,
              border: cardBorder,
              backgroundColor: cardBg,
              color: textPrimary,
              fontSize: 12.5,
              fontWeight: 600,
              cursor: 'pointer',
              outline: 'none',
            }}
          >
            <option value="classic">Accueil de {userName}</option>
            <option value="monthly">Synthèse mensuelle</option>
          </select>

          <button
            type="button"
            onClick={() => onSelectFeature('crm-settings')}
            title="Options de la page d’accueil"
            style={{
              width: 34,
              height: 32,
              borderRadius: 8,
              border: cardBorder,
              backgroundColor: cardBg,
              color: textPrimary,
              cursor: 'pointer',
              fontWeight: 800,
            }}
          >
            ⋯
          </button>
        </div>
      </div>

      {isLoading ? (
        <SkeletonAppView theme={theme} />
      ) : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 14 }}>
            {dashboard.kpis.map((kpi) => (
              <div
                key={kpi.label}
                style={{
                  backgroundColor: cardBg,
                  border: cardBorder,
                  borderRadius: 10,
                  padding: '16px 18px',
                  boxShadow: isDark ? 'none' : '0 1px 3px rgba(15, 23, 42, 0.04)',
                }}
              >
                <div style={{ fontSize: 12, fontWeight: 600, color: textMuted }}>{kpi.label}</div>
                <div
                  style={{
                    fontSize: 22,
                    fontWeight: 800,
                    color: textPrimary,
                    marginTop: 12,
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {kpi.value}
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.05fr) minmax(0, 1fr)', gap: 14 }}>
            <div
              style={{
                backgroundColor: cardBg,
                border: cardBorder,
                borderRadius: 10,
                padding: '16px 18px 12px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                boxShadow: isDark ? 'none' : '0 1px 3px rgba(15, 23, 42, 0.04)',
              }}
            >
              <div>
                <div style={{ fontSize: 13.5, fontWeight: 700, color: textPrimary, marginBottom: 14 }}>
                  {homeVariant === 'classic' ? 'Mes tâches ouvertes' : 'Mes affaires clôturées ce mois'}
                </div>

                {homeVariant === 'classic' ? (
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                      <thead>
                        <tr style={{ borderTop: cardBorder, borderBottom: cardBorder, textAlign: 'left', color: textMuted }}>
                          <th style={{ padding: '9px 8px 9px 0', fontWeight: 700 }}>Sujet</th>
                          <th style={{ padding: '9px 8px', fontWeight: 700, whiteSpace: 'nowrap' }}>Échéance</th>
                          <th style={{ padding: '9px 8px', fontWeight: 700 }}>Statut</th>
                          <th style={{ padding: '9px 0 9px 8px', fontWeight: 700 }}>Priorité</th>
                        </tr>
                      </thead>
                      <tbody>
                        {visibleTasks.map((t) => (
                          <tr key={t.id} style={{ borderBottom: isDark ? '1px solid rgba(255,255,255,0.05)' : '1px solid #f1f5f9' }}>
                            <td style={{ padding: '10px 8px 10px 0' }}>
                              <button
                                type="button"
                                onClick={() => onSelectFeature('tasks')}
                                style={{
                                  background: 'none',
                                  border: 'none',
                                  padding: 0,
                                  textAlign: 'left',
                                  color: isDark ? '#60A5FA' : '#2563EB',
                                  fontSize: 12,
                                  fontWeight: 500,
                                  cursor: 'pointer',
                                  lineHeight: 1.4,
                                }}
                              >
                                {t.subject}
                              </button>
                            </td>
                            <td style={{ padding: '10px 8px', color: textPrimary, whiteSpace: 'nowrap' }}>{t.dueDate}</td>
                            <td style={{ padding: '10px 8px', color: textPrimary, whiteSpace: 'nowrap' }}>{t.status}</td>
                            <td style={{ padding: '10px 0 10px 8px', color: textPrimary, whiteSpace: 'nowrap' }}>{t.priority}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                      <thead>
                        <tr style={{ borderTop: cardBorder, borderBottom: cardBorder, textAlign: 'left', color: textMuted }}>
                          <th style={{ padding: '9px 8px 9px 0', fontWeight: 700 }}>Nom de l’affaire</th>
                          <th style={{ padding: '9px 8px', fontWeight: 700 }}>Montant</th>
                          <th style={{ padding: '9px 8px', fontWeight: 700 }}>Étape</th>
                          <th style={{ padding: '9px 0 9px 8px', fontWeight: 700 }}>Clôture</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr style={{ borderBottom: isDark ? '1px solid rgba(255,255,255,0.05)' : '1px solid #f1f5f9' }}>
                          <td style={{ padding: '12px 8px 12px 0' }}>
                            <button
                              type="button"
                              onClick={() => onSelectFeature('deals')}
                              style={{
                                background: 'none',
                                border: 'none',
                                padding: 0,
                                color: isDark ? '#60A5FA' : '#2563EB',
                                fontSize: 12.5,
                                fontWeight: 600,
                                cursor: 'pointer',
                              }}
                            >
                              Zylker Entreprise
                            </button>
                          </td>
                          <td style={{ padding: '12px 8px', color: textPrimary, fontWeight: 600 }}>234 560 €</td>
                          <td style={{ padding: '12px 8px' }}>
                            <span
                              style={{
                                padding: '3px 9px',
                                borderRadius: 6,
                                fontSize: 11,
                                fontWeight: 700,
                                backgroundColor: isDark ? 'rgba(239, 68, 68, 0.2)' : '#FEE2E2',
                                color: isDark ? '#FCA5A5' : '#991B1B',
                              }}
                            >
                              Qualification
                            </span>
                          </td>
                          <td style={{ padding: '12px 0 12px 8px', color: textPrimary }}>26/11/2025</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 10, paddingTop: 12, fontSize: 11.5, color: textMuted }}>
                <span>
                  {homeVariant === 'classic'
                    ? `${taskPage * pageSize + 1} - ${Math.min((taskPage + 1) * pageSize, dashboard.tasks.length)} sur ${dashboard.tasks.length}`
                    : '1 - 1'}
                </span>
                <button
                  type="button"
                  disabled={taskPage === 0 || homeVariant !== 'classic'}
                  onClick={() => setTaskPage((p) => Math.max(0, p - 1))}
                  style={{
                    border: 'none',
                    background: 'none',
                    color: taskPage === 0 || homeVariant !== 'classic' ? (isDark ? '#475569' : '#cbd5e1') : textPrimary,
                    cursor: taskPage === 0 || homeVariant !== 'classic' ? 'default' : 'pointer',
                    fontSize: 14,
                  }}
                >
                  ‹
                </button>
                <button
                  type="button"
                  disabled={(taskPage + 1) * pageSize >= dashboard.tasks.length || homeVariant !== 'classic'}
                  onClick={() => setTaskPage((p) => p + 1)}
                  style={{
                    border: 'none',
                    background: 'none',
                    color: (taskPage + 1) * pageSize >= dashboard.tasks.length || homeVariant !== 'classic' ? (isDark ? '#475569' : '#cbd5e1') : textPrimary,
                    cursor: (taskPage + 1) * pageSize >= dashboard.tasks.length || homeVariant !== 'classic' ? 'default' : 'pointer',
                    fontSize: 14,
                  }}
                >
                  ›
                </button>
              </div>
            </div>

            <div
              style={{
                backgroundColor: cardBg,
                border: cardBorder,
                borderRadius: 10,
                padding: '16px 18px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                boxShadow: isDark ? 'none' : '0 1px 3px rgba(15, 23, 42, 0.04)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 10, flexWrap: 'wrap' }}>
                <div style={{ fontSize: 13.5, fontWeight: 700, color: textPrimary }}>Diagramme des ventes</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 10.5, color: textMuted }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <span style={{ width: 9, height: 9, borderRadius: 2, backgroundColor: '#38BDF8', display: 'inline-block' }} />
                    <span>Volume (k€)</span>
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <span style={{ width: 12, height: 2.5, borderRadius: 2, backgroundColor: '#FF6B00', display: 'inline-block' }} />
                    <span>Affaires actives</span>
                  </span>
                </div>
              </div>

              <CrmSalesChart theme={theme} series={dashboard.monthlySeries} />
            </div>
          </div>
        </>
      )}
    </div>
  );
};
