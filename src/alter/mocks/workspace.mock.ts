import type { NotificationItem, WorkspaceItem } from '../types';

export const DEFAULT_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    title: 'Point de vente',
    description: 'Mise à jour v17.2 disponible pour vos caisses.',
    time: 'Il y a 5 min',
    read: false,
  },
  {
    id: 'notif-2',
    title: 'CRM',
    description: 'Nouvelle opportunité qualifiée pour eva-studio.',
    time: 'Il y a 35 min',
    read: false,
  },
  {
    id: 'notif-3',
    title: 'Socle transversal',
    description: 'Synchronisation des contacts et du calendrier réussie.',
    time: 'Il y a 2h',
    read: true,
  },
];

export const DEFAULT_WORKSPACES: WorkspaceItem[] = [
  {
    id: 'eva-studio',
    name: 'eva-studio',
    description: 'Environnement principal de gestion opérationnelle et créative',
    role: 'Propriétaire',
    accentColor: '#FF6B00',
    membersCount: 8,
    appsCount: 17,
    region: 'Europe (Paris)',
    plan: 'Enterprise',
    isPrimary: true,
    members: [
      { id: 'm1', name: 'Nathan Michel', email: 'nathan@eva-studio.fr', role: 'Propriétaire', color: '#FF6B00', initials: 'NM' },
      { id: 'm2', name: 'Camille Laurent', email: 'camille@eva-studio.fr', role: 'Administrateur', color: '#3B82F6', initials: 'CL' },
      { id: 'm3', name: 'Lucas Bernard', email: 'lucas@eva-studio.fr', role: 'Membre', color: '#10B981', initials: 'LB' },
    ],
  },
  {
    id: 'eva-labs',
    name: 'eva-labs',
    description: 'Pôle R&D, automatisations et prototypage produit',
    role: 'Administrateur',
    accentColor: '#3B82F6',
    membersCount: 4,
    appsCount: 9,
    region: 'Europe (Paris)',
    plan: 'Pro',
    members: [
      { id: 'm4', name: 'Nathan Michel', email: 'nathan@eva-studio.fr', role: 'Administrateur', color: '#3B82F6', initials: 'NM' },
      { id: 'm5', name: 'Sarah Morel', email: 'sarah@eva-studio.fr', role: 'Propriétaire', color: '#8B5CF6', initials: 'SM' },
    ],
  },
  {
    id: 'alter-operations',
    name: 'alter-operations',
    description: 'Plateforme logistique multi-entrepôts et support client',
    role: 'Membre',
    accentColor: '#10B981',
    membersCount: 15,
    appsCount: 14,
    region: 'Europe (Francfort)',
    plan: 'Enterprise',
    members: [
      { id: 'm6', name: 'Thomas Girard', email: 'thomas@alter.network', role: 'Propriétaire', color: '#10B981', initials: 'TG' },
      { id: 'm7', name: 'Chloé Martin', email: 'chloe@alter.network', role: 'Administrateur', color: '#EC4899', initials: 'CM' },
      { id: 'm8', name: 'Nathan Michel', email: 'nathan@eva-studio.fr', role: 'Membre', color: '#FF6B00', initials: 'NM' },
    ],
  },
];
