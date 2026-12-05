import type {
  CrmFolderNode,
  CrmNavLeaf,
  CrmSalesMetricPoint,
  CrmTaskItem,
  CrmTeamspace,
} from '../types';

export const CRM_TEAMSPACES: CrmTeamspace[] = [
  { id: 'sales-team', code: 'EC', name: 'Équipe Commerciale', color: '#10B981' },
  { id: 'crm-global', code: 'EG', name: 'Espace CRM Global', color: '#3B82F6' },
  { id: 'customer-care', code: 'SC', name: 'Support & Fidélisation', color: '#8B5CF6' },
];

export const CRM_TOP_NAV_ITEMS: CrmNavLeaf[] = [
  { id: 'home', label: 'Accueil', category: 'Général', icon: 'home' },
  { id: 'reports', label: 'Rapports', category: 'Pilotage', icon: 'reports' },
  { id: 'analytics', label: 'Analyses', category: 'Pilotage', icon: 'analytics' },
  { id: 'requests', label: 'Mes demandes', category: 'Général', icon: 'requests' },
];

export const CRM_TEAMSPACE_ROOT_MODULES: CrmNavLeaf[] = [
  { id: 'leads', label: 'Pistes', category: 'Module CRM', icon: 'leads' },
  { id: 'contacts', label: 'Contacts', category: 'Module CRM', icon: 'contacts' },
  { id: 'sales-enablement', label: 'Aide à la vente', category: 'Module CRM', icon: 'enablement' },
  { id: 'account-admin', label: 'Admin. comptes', category: 'Module CRM', icon: 'admin' },
  { id: 'accounts', label: 'Comptes', category: 'Module CRM', icon: 'accounts' },
  { id: 'deals', label: 'Affaires', category: 'Module CRM', icon: 'deals' },
];

export const CRM_TEAMSPACE_FOLDERS: CrmFolderNode[] = [
  {
    id: 'folder-sales',
    label: 'Ventes',
    defaultExpanded: true,
    items: [
      { id: 'sales-pipeline', label: 'Pipeline des ventes', category: 'Dossier Ventes', icon: 'pipeline' },
      { id: 'forecasts', label: 'Prévisions', category: 'Dossier Ventes', icon: 'forecasts' },
      { id: 'campaigns', label: 'Campagnes', category: 'Dossier Ventes', icon: 'campaigns' },
    ],
  },
  {
    id: 'folder-sales-activities',
    label: 'Activités commerciales',
    defaultExpanded: true,
    items: [
      { id: 'tasks', label: 'Tâches', category: 'Dossier Activités', icon: 'tasks' },
      { id: 'meetings', label: 'Réunions', category: 'Dossier Activités', icon: 'meetings' },
      { id: 'calls', label: 'Appels', category: 'Dossier Activités', icon: 'calls' },
    ],
  },
  {
    id: 'folder-inventory',
    label: 'Catalogue & Facturation',
    defaultExpanded: true,
    items: [
      { id: 'invoices', label: 'Factures', category: 'Dossier Catalogue', icon: 'invoices' },
      { id: 'products', label: 'Produits', category: 'Dossier Catalogue', icon: 'products' },
      { id: 'quotes', label: 'Devis', category: 'Dossier Catalogue', icon: 'quotes' },
      { id: 'sales-orders', label: 'Commandes clients', category: 'Dossier Catalogue', icon: 'sales-orders' },
      { id: 'purchase-orders', label: 'Bons de commande', category: 'Dossier Catalogue', icon: 'purchase-orders' },
    ],
  },
];

export const CRM_TEAMSPACE_BOTTOM_MODULES: CrmNavLeaf[] = [
  { id: 'services', label: 'Services', category: 'Module CRM', icon: 'services' },
  { id: 'projects', label: 'Projets', category: 'Module CRM', icon: 'projects' },
  { id: 'voc', label: 'Voix du client', category: 'Module CRM', icon: 'voc' },
];

export const CRM_EXTRA_DEV_VIEWS: Record<string, { label: string; category: string }> = {
  'quick-create': { label: 'Création rapide', category: 'Action CRM' },
  'new-teamspace': { label: 'Nouvel espace d’équipe', category: 'Espace CRM' },
  'create-folder': { label: 'Créer un dossier', category: 'Espace CRM' },
  'associate-modules': { label: 'Associer des modules', category: 'Espace CRM' },
  'manage-teamspace': { label: 'Gérer l’espace CRM', category: 'Espace CRM' },
  'all-teamspaces': { label: 'Voir tous les espaces', category: 'Espace CRM' },
  'crm-signals': { label: 'Signaux & Automatisations', category: 'Outils CRM' },
  'crm-notifications': { label: 'Notifications CRM', category: 'Outils CRM' },
  'crm-calendar': { label: 'Agenda commercial', category: 'Outils CRM' },
  'crm-marketplace': { label: 'Extensions CRM', category: 'Outils CRM' },
  'crm-settings': { label: 'Paramètres du CRM', category: 'Administration' },
};

export const CRM_OPEN_TASKS: CrmTaskItem[] = [
  {
    id: 't1',
    subject: 'Envoyer les supports de suivi sur les cas d’usage finance',
    dueDate: '23 nov. 2025',
    status: 'Non démarré',
    priority: 'Très haute',
  },
  {
    id: 't2',
    subject: 'Partager les vidéos de démonstration CRM',
    dueDate: '14 nov. 2025',
    status: 'En cours',
    priority: 'Normale',
  },
  {
    id: 't3',
    subject: 'Obtenir la validation commerciale de la direction',
    dueDate: '13 nov. 2025',
    status: 'En cours',
    priority: 'Normale',
  },
  {
    id: 't4',
    subject: 'Préparer la proposition tarifaire annuelle Grand Compte',
    dueDate: '12 nov. 2025',
    status: 'En cours',
    priority: 'Haute',
  },
  {
    id: 't5',
    subject: 'Relancer le décideur technique suite au POC',
    dueDate: '10 nov. 2025',
    status: 'Non démarré',
    priority: 'Haute',
  },
  {
    id: 't6',
    subject: 'Mettre à jour la fiche compte et les contacts associés',
    dueDate: '08 nov. 2025',
    status: 'En cours',
    priority: 'Normale',
  },
  {
    id: 't7',
    subject: 'Vérifier la conformité contractuelle avant signature',
    dueDate: '05 nov. 2025',
    status: 'En cours',
    priority: 'Très haute',
  },
  {
    id: 't8',
    subject: 'Planifier l’atelier de déploiement Phase 0',
    dueDate: '02 nov. 2025',
    status: 'Non démarré',
    priority: 'Normale',
  },
];

export const CRM_SALES_CLASSIC_SERIES: CrmSalesMetricPoint[] = [
  { month: 'Jan', volumeK: 48, activeDeals: 24 },
  { month: 'Fév', volumeK: 62, activeDeals: 28 },
  { month: 'Mar', volumeK: 74, activeDeals: 36 },
  { month: 'Avr', volumeK: 58, activeDeals: 32 },
  { month: 'Mai', volumeK: 94, activeDeals: 46 },
  { month: 'Juin', volumeK: 122, activeDeals: 56 },
  { month: 'Juil', volumeK: 108, activeDeals: 52 },
  { month: 'Août', volumeK: 76, activeDeals: 40 },
  { month: 'Sep', volumeK: 130, activeDeals: 62 },
  { month: 'Oct', volumeK: 144, activeDeals: 69 },
  { month: 'Nov', volumeK: 136, activeDeals: 65 },
  { month: 'Déc', volumeK: 154, activeDeals: 74 },
];

export const CRM_SALES_MONTHLY_SERIES: CrmSalesMetricPoint[] = [
  { month: 'Jan', volumeK: 34, activeDeals: 18 },
  { month: 'Fév', volumeK: 42, activeDeals: 22 },
  { month: 'Mar', volumeK: 56, activeDeals: 29 },
  { month: 'Avr', volumeK: 68, activeDeals: 34 },
  { month: 'Mai', volumeK: 82, activeDeals: 42 },
  { month: 'Juin', volumeK: 95, activeDeals: 48 },
  { month: 'Juil', volumeK: 88, activeDeals: 45 },
  { month: 'Août', volumeK: 64, activeDeals: 36 },
  { month: 'Sep', volumeK: 108, activeDeals: 54 },
  { month: 'Oct', volumeK: 126, activeDeals: 61 },
  { month: 'Nov', volumeK: 118, activeDeals: 58 },
  { month: 'Déc', volumeK: 140, activeDeals: 68 },
];
