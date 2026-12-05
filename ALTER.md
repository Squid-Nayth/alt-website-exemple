# ALTER — Spécifications Produit & Architecture Technique (Phase 0)

## 1. Vision & Problème résolu
**ALTER** est une suite cloud d’applications de gestion et d’ERP modulaire conçue pour centraliser l’ensemble des données d’une organisation (indépendants, PME/ETI, établissements, équipes) au sein d’un bureau unifié.

Plutôt que de multiplier des logiciels cloisonnés générant des doublons et des ruptures de données, ALTER repose sur :
- **Une architecture multi-tenant** isolée par espace de travail (*Workspace*), identifié par son `workspaceId` technique.
- **Un socle transversal partagé** accessible à tous les workspaces.
- **Des applications métiers modulaires** activables ou désinstallables indépendamment par chaque organisation.

---

## 2. Périmètre fonctionnel Phase 0

### Socle Transversal & Applications cœur (`PHASE_ZERO_DESKTOP_APPS`)
| ID | Nom | Nature | Scope Backend principal |
| --- | --- | --- | --- |
| `crm` | **CRM** | Application métier (désinstallable) | Teamspaces, KPIs accueil, tâches ouvertes, séries mensuelles des ventes *(sous-modules en développement)* |
| `helpdesk` | **HelpDesk** | Application métier (désinstallable) | Écran prêt à brancher (tickets, SLA) |
| `contacts` | **Contact** | Socle Transversal | Répertoire unifié inter-modules |
| `calendrier` | **Calendrier** | Socle Transversal | Agenda partagé |
| `parametres` | **Paramètres** | Socle Transversal | Préférences utilisateur & tenant |
| `apps` | **Gestion des applications** | Socle Transversal | Catalogue global + installation/désinstallation par workspace |
| `automatisation` | **Automatisation** | Socle Transversal | Scénarios inter-applications |
| `ia` | **IA** | Socle Transversal | Endpoint conversationnel contextuel scopé par workspace |

### Catalogue complet des 17 applications métiers (`STORE_APPLICATIONS`)
`CRM`, `PRM`, `Ventes`, `Point de vente`, `Finance`, `Stock`, `Achats`, `Production`, `RH`, `Marketing`, `Projets`, `Feuilles de temps`, `Planification`, `Rendez-vous`, `Documents`, `Discussion`, `HelpDesk`.

> En **Phase 0**, sont branchés à l’API : l’authentification & restauration de session (`/auth/*`), le CRUD multi-tenant des workspaces & membres (`/workspaces/*`), le catalogue & l’état des applications par tenant (`/apps/catalog`, `/workspaces/:id/apps/*`), les préférences du dock, les notifications (`/notifications/*`), l’assistant IA (`/ai/chat`) et l’accueil du **CRM** (`/crm/teamspaces`, `/crm/dashboard`). Tous les sous-modules détaillés du CRM affichent l’état **« En développement »**.

---

## 3. Architecture Multi-Tenant & Flux d'exécution

1. **Authentification (`useAuthSession` + `auth.service.ts`)** :
   - L’utilisateur se connecte ou s’inscrit sans SSO (`POST /auth/login` ou `POST /auth/register`) et reçoit `{ token, user }`.
   - Au rechargement, `GET /auth/me` restaure automatiquement la session si un jeton Bearer est présent dans `localStorage`.
   - Toute réponse HTTP `401` déclenche automatiquement une déconnexion propre et le retour à l’écran de connexion.
2. **Isolation Multi-Tenant (`X-Alter-Workspace`)** :
   - Après sélection d’un `WorkspaceItem`, son `id` technique (ex. `eva-studio`) est stocké et injecté automatiquement dans l’en-tête HTTP `X-Alter-Workspace` par `apiRequest()`.
3. **Découplage Frontend / Backend** :
   - `src/alter/config/env.ts` : configuration `VITE_API_BASE_URL`, timeout et clés de stockage.
   - `src/alter/types/*.ts` : contrats TypeScript stricts partagés entre l’UI et l’API.
   - `src/alter/api/endpoints.ts` + `*.service.ts` : table unique des routes REST et services métier avec fallback automatique vers `src/alter/mocks/` lorsque `VITE_API_BASE_URL` est vide.
   - `src/alter/hooks/*.ts` : gestion d’état métier séparée des vues React (`src/alter/features/*`).

---

## 4. Optimisations Frontend & Rendu Instantané

- **Couleurs & Thème à 0 ms** : un script synchrone dans `index.html` applique la classe `light` ou `dark` avant le premier rendu, et `src/styles/tokens.css` expose toutes les couleurs via variables CSS natives (aucun flash blanc/noir).
- **Icônes & Visuels rapides** :
  - Le logo principal `/alter-a-logo.png` est préchargé en priorité dans `index.html` (`fetchpriority="high"`).
  - Les icônes applicatives 96×96 et la mascotte IA sont inlinées dans leurs chunks lazy (`assetsInlineLimit: 24576`), pré-décodées en mémoire via `preloadDesktopAssets()`, et teintées par variables CSS (`src/styles/app-icons.css`) sans recalcul JS au survol.
- **Découpage & Préchargement** : les écrans lourds (`WorkspaceSelectorView`, `DesktopView`, `AppStoreView`, `CrmView`, `AlterAiWindow`, `AlterSpotlightSearch`) sont découpés en chunks lazy et préchargés en tâche de fond (`requestIdleCallback`).

Pour le guide pratique d’installation, la carte complète des fichiers et le détail des requêtes/réponses REST, consultez [`README.md`](./README.md).
