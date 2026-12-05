import { IS_BACKEND_CONNECTED } from '../config/env';
import {
  CRM_OPEN_TASKS,
  CRM_SALES_CLASSIC_SERIES,
  CRM_SALES_MONTHLY_SERIES,
  CRM_TEAMSPACES,
} from '../mocks/crm.mock';
import type { CrmDashboardPayload, CrmTeamspace } from '../types';
import { apiRequest } from './client';
import { API_ENDPOINTS } from './endpoints';

/**
 * Service Métier CRM (Phase 0 : Teamspaces & Tableau de bord Accueil).
 */
export const crmService = {
  /** GET /crm/teamspaces (X-Alter-Workspace) → CrmTeamspace[] */
  async listTeamspaces(workspaceId?: string): Promise<CrmTeamspace[]> {
    if (IS_BACKEND_CONNECTED && workspaceId) {
      return apiRequest<CrmTeamspace[]>(API_ENDPOINTS.CRM.TEAMSPACES, { workspaceId });
    }
    return CRM_TEAMSPACES;
  },

  /** GET /crm/dashboard?variant=classic|monthly (X-Alter-Workspace) → CrmDashboardPayload */
  async getDashboard(variant: 'classic' | 'monthly', workspaceId?: string): Promise<CrmDashboardPayload> {
    if (IS_BACKEND_CONNECTED && workspaceId) {
      return apiRequest<CrmDashboardPayload>(API_ENDPOINTS.CRM.DASHBOARD(variant), { workspaceId });
    }
    return {
      kpis:
        variant === 'classic'
          ? [
              { label: 'Mes affaires en cours', value: '272' },
              { label: 'Affaires non traitées', value: '304' },
              { label: 'Mes appels du jour', value: '0' },
              { label: 'Mes pistes', value: '120' },
            ]
          : [
              { label: 'Mes affaires en cours', value: '19' },
              { label: 'Affaires non traitées', value: '2' },
              { label: 'Mes appels du jour', value: '10' },
              { label: 'Mes pistes', value: '407' },
            ],
      tasks: CRM_OPEN_TASKS,
      monthlySeries: variant === 'classic' ? CRM_SALES_CLASSIC_SERIES : CRM_SALES_MONTHLY_SERIES,
    };
  },
};
