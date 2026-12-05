// ── Types Module CRM ───────────────────────────────────────────────────────

export type CrmIconName =
  | 'home'
  | 'reports'
  | 'analytics'
  | 'requests'
  | 'leads'
  | 'contacts'
  | 'enablement'
  | 'admin'
  | 'accounts'
  | 'deals'
  | 'tasks'
  | 'meetings'
  | 'calls'
  | 'invoices'
  | 'products'
  | 'quotes'
  | 'sales-orders'
  | 'purchase-orders'
  | 'services'
  | 'projects'
  | 'voc'
  | 'pipeline'
  | 'forecasts'
  | 'campaigns'
  | 'settings';

export interface CrmNavLeaf {
  id: string;
  label: string;
  category: string;
  icon: CrmIconName;
}

export interface CrmFolderNode {
  id: string;
  label: string;
  defaultExpanded?: boolean;
  items: CrmNavLeaf[];
}

export interface CrmTeamspace {
  id: string;
  code: string;
  name: string;
  color: string;
}

export interface CrmTaskItem {
  id: string;
  subject: string;
  dueDate: string;
  status: string;
  priority: string;
}

export interface CrmSalesMetricPoint {
  month: string;
  volumeK: number;
  activeDeals: number;
}

export interface CrmDashboardPayload {
  kpis: Array<{ label: string; value: string }>;
  tasks: CrmTaskItem[];
  monthlySeries: CrmSalesMetricPoint[];
}
