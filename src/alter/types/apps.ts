// ── Types Applications, Bureau & Magasin ALTER ─────────────────────────────

export type AppStatusFilter = 'all' | 'installed' | 'available';

export interface StoreAppItem {
  id: string;
  name: string;
  subtitle: string;
  category: string;
  appType: 'metier' | 'transversale';
  categoryCount?: number;
  bannerGradient: string;
  accentColor: string;
  installed: boolean;
  version: string;
  downloads: string;
  rating: number;
  reviewsCount: number;
  size: string;
  developer: string;
  description: string;
  features: string[];
  iconType: string;
  iconSrc: string;
}

export interface DesktopAppItem {
  id: string;
  name: string;
  iconSrc: string;
  gradient: string;
  glow: string;
  badge?: string;
  hasDroplet?: boolean;
}

export interface DockItem {
  id: string;
  name: string;
  iconSrc: string;
}

export interface AppRegistryEntry {
  name: string;
  iconSrc: string;
  isMetier: boolean;
  category: string;
}

export interface UserAppsState {
  uninstalledAppIds: string[];
  installedExtraAppIds: string[];
  dockItemIds: string[];
}
