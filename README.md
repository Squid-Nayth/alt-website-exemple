# ALTER — Console Cloud & Suite ERP Multi-Tenant (Frontend)

**ALTER** est l’interface frontend de la suite cloud modulaire **ALTER**, conçue pour centraliser les outils transversaux et les applications métiers d’une organisation au sein d’un espace de travail unifié.

Ce document est pensé comme un **guide complet de prise en main pour le développeur backend** : il explique la vision produit, l’architecture du code, où brancher vos routes REST et les formats JSON exacts attendus par l’interface.

> Pour la synthèse des spécifications produit Phase 0, voir aussi [`ALTER.md`](./ALTER.md).

---

## 1. Comprendre le projet en 2 minutes

### Concept produit
- **Un socle transversal commun** : Contact, Calendrier, Paramètres, Gestion des applications, Automatisation, Assistant IA.
- **17 applications métiers à la carte** : `CRM`, `PRM`, `Ventes`, `Point de vente`, `Finance`, `Stock`, `Achats`, `Production`, `RH`, `Marketing`, `Projets`, `Feuilles de temps`, `Planification`, `Rendez-vous`, `Documents`, `Discussion`, `HelpDesk`.
- **Multi-tenant par Workspace** : chaque organisation possède un espace de travail (`WorkspaceItem`) isolé par son identifiant technique `id`. Toutes les requêtes métier transmettent automatiquement `X-Alter-Workspace: <workspaceId>`.
- **Mode hybride Mock / Backend réel** :
  - Tant que `VITE_API_BASE_URL` est vide, l’interface fonctionne de manière autonome sur les données locales (`src/alter/mocks/`).
  - Dès que `VITE_API_BASE_URL` est renseigné dans `.env.local`, `IS_BACKEND_CONNECTED` passe à `true` et tous les écrans consomment automatiquement vos endpoints REST.

### Stack technique
- **React 19** + **TypeScript 5** (mode strict)
- **Vite 8** (bundle découplé par domaine, assets critiques préchargés)
- **CSS natif + Variables CSS** (`src/styles/tokens.css`, `app-icons.css`) pour un rendu instantané Clair / Sombre sans surcharge runtime

---

## 2. Démarrage rapide

### Prérequis
- **Node.js** `>= 20`
- **npm** `>= 10`

### Installation & commandes
```bash
npm install
npm run dev        # Démarre le serveur de développement sur http://localhost:5173
npm run typecheck  # Vérifie le typage TypeScript (tsc --noEmit)
npm run build      # Génère le build de production optimisé dans dist/
npm run preview    # Prévisualise le build de production en local
```

### Connecter votre Backend (`.env.local`)
Copiez `.env.example` vers `.env.local` à la racine du projet :

```bash
cp .env.example .env.local
```

Puis définissez l’URL de votre API :
```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

> **CORS côté Backend** : autorisez l’origine `http://localhost:5173` ainsi que les en-têtes `Authorization`, `Content-Type` et `X-Alter-Workspace`.

---

## 3. Architecture du code (Où intervenir ?)

Le code est structuré par responsabilités pour vous éviter de fouiller dans les composants UI :

```text
src/
├── index.css                      # Reset global + chargement tokens/animations/icônes
├── App.tsx                        # Racine avec ErrorBoundary
├── styles/
│   ├── tokens.css                 # Couleurs Light / Dark (variables CSS instantanées)
│   ├── animations.css             # Keyframes GPU (transform / opacity)
│   └── app-icons.css              # Palettes multicolores & styles natifs des tuiles
└── alter/
    ├── AlterConsoleApp.tsx        # Orchestrateur principal (Auth → Workspace → Bureau)
    ├── config/
    │   └── env.ts                 # VITE_API_BASE_URL, timeout (15s), clés localStorage
    ├── types/                     # SOURCE DE VÉRITÉ des modèles & payloads JSON
    │   ├── index.ts               # Export global de tous les types
    │   ├── auth.ts                # UserProfile, AuthCredentials, AuthSession
    │   ├── workspace.ts           # WorkspaceItem, WorkspaceMember, payloads CRUD
    │   ├── apps.ts                # StoreAppItem, UserAppsState, DesktopAppItem
    │   ├── crm.ts                 # CrmTeamspace, CrmDashboardPayload, CrmTaskItem
    │   └── common.ts              # NotificationItem, ThemeMode, AiChatMessage
    ├── api/                       # COUCHE RÉSEAU À BRANCHER
    │   ├── endpoints.ts           # Table centralisée de toutes les URLs REST attendues
    │   ├── client.ts              # Wrapper fetch (Bearer, X-Alter-Workspace, 401, erreurs)
    │   ├── auth.service.ts        # Connexion, inscription, /auth/me, statut, déconnexion
    │   ├── workspace.service.ts   # CRUD workspaces & gestion des membres
    │   ├── apps.service.ts        # Catalogue, installation/désinstallation, ordre du dock
    │   ├── notification.service.ts# Lecture & acquittement des notifications
    │   ├── crm.service.ts         # Teamspaces & tableau de bord CRM
    │   ├── ai.service.ts          # Chat Assistant IA
    │   └── index.ts               # Export unifié des services
    ├── mocks/                     # Jeux de données de référence (fallback sans backend)
    │   ├── appsCatalog.mock.ts
    │   ├── workspace.mock.ts
    │   └── crm.mock.ts
    ├── hooks/                     # Hooks métier (appel des services + état React)
    │   ├── useAuthSession.ts
    │   ├── useWorkspaces.ts
    │   ├── useDesktopApps.ts
    │   ├── useNotifications.ts
    │   ├── useDesktopPreferences.ts
    │   └── useTheme.ts
    ├── assets/
    │   └── assetRegistry.ts       # Registre & pré-décodage mémoire des icônes
    ├── components/                # Composants UI réutilisables (Logo, Orbe IA, Tuiles, CTA)
    └── features/                  # Vues découpées par écran (auth, workspaces, desktop, app-store, crm)
```

### Fichiers clés pour l'intégration Backend
1. **`src/alter/api/endpoints.ts`** : modifiez les chemins si vos routes diffèrent.
2. **`src/alter/types/*.ts`** : vérifiez la structure exacte des objets JSON attendus.
3. **`src/alter/mocks/*.mock.ts`** : exemples complets de payloads valides.

---

## 4. Fonctionnement HTTP, Auth & Erreurs (`src/alter/api/client.ts`)

1. **En-têtes envoyés automatiquement par `apiRequest()`** :
   - `Authorization: Bearer <token>` (lu depuis `localStorage` clé `alter_auth_token`)
   - `X-Alter-Workspace: <workspaceId>` (sur toutes les requêtes rattachées à un workspace)
   - `Content-Type: application/json` (dès qu’un `body` JSON est présent)
2. **Codes HTTP & Erreurs attendus** :
   - `200` / `201` : JSON parsé automatiquement selon le contrat TypeScript.
   - `204 No Content` : accepté sans corps de réponse (`DELETE`, `PATCH`, `PUT`, `POST /logout`).
   - `401 Unauthorized` : supprime le token local et ramène automatiquement l’utilisateur vers l’écran de connexion (`AuthView`).
   - Toute autre réponse non-`2xx` lève `AlterApiError(status, message, details)`. Si votre backend renvoie `{ "message": "Mot de passe incorrect" }`, ce message est affiché directement dans l’interface (ex. sur l’écran de connexion).

---

## 5. Contrats REST attendus (Endpoints & Payloads)

### A. Authentification (`auth.service.ts`)
| Action | Méthode & Route | Body envoyé | Réponse attendue |
| --- | --- | --- | --- |
| Connexion | `POST /auth/login` | `{ emailOrUsername, password }` | `AuthSession` (`{ token, user }`) |
| Inscription | `POST /auth/register` | `{ emailOrUsername, password, name, username }` | `AuthSession` (`{ token, user }`) |
| Restaurer session | `GET /auth/me` | — | `UserProfile` |
| Changer statut | `PATCH /auth/me/status` | `{ status: 'online' \| 'away' \| 'dnd' \| 'offline' }` | `204` |
| Déconnexion | `POST /auth/logout` | — | `204` |

Exemple `AuthSession` :
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "user-1",
    "name": "Nathan Michel",
    "username": "nathan",
    "email": "nathan@alter.network",
    "avatarInitials": "N",
    "status": "online"
  }
}
```

### B. Workspaces & Membres (`workspace.service.ts`)
| Action | Méthode & Route | Body envoyé | Réponse attendue |
| --- | --- | --- | --- |
| Lister | `GET /workspaces` | — | `WorkspaceItem[]` |
| Créer | `POST /workspaces` | `{ name, description?, accentColor }` | `WorkspaceItem` |
| Mettre à jour | `PATCH /workspaces/:id` | `{ name, description, accentColor }` | `WorkspaceItem` |
| Supprimer | `DELETE /workspaces/:id` | — | `204` |
| Inviter membre | `POST /workspaces/:id/members` | `{ email, role }` | `WorkspaceMember` |
| Retirer membre | `DELETE /workspaces/:id/members/:memberId` | — | `204` |

Rôles supportés (`WorkspaceRole`) : `"Propriétaire" | "Administrateur" | "Membre"`.

### C. Applications & Préférences Dock (`apps.service.ts`)
| Action | Méthode & Route | Body envoyé | Réponse attendue |
| --- | --- | --- | --- |
| Catalogue | `GET /apps/catalog` | — *(header `X-Alter-Workspace`)* | `StoreAppItem[]` |
| État apps tenant | `GET /workspaces/:wsId/apps/state` | — | `UserAppsState` |
| Installer app | `POST /workspaces/:wsId/apps/:appId/install` | — | `200` ou `204` |
| Désinstaller app | `DELETE /workspaces/:wsId/apps/:appId` | — | `204` |
| Ordre du Dock | `PUT /workspaces/:wsId/preferences/dock` | `{ dockItemIds: string[] }` | `200` ou `204` |

Exemple `UserAppsState` :
```json
{
  "uninstalledAppIds": [],
  "installedExtraAppIds": ["finance", "projets"],
  "dockItemIds": ["home", "crm", "helpdesk", "contacts", "apps", "parametres"]
}
```

### D. Notifications (`notification.service.ts`)
| Action | Méthode & Route | Body envoyé | Réponse attendue |
| --- | --- | --- | --- |
| Lister | `GET /notifications` | — *(header `X-Alter-Workspace`)* | `NotificationItem[]` |
| Marquer lue | `PATCH /notifications/:id/read` | — | `200` ou `204` |
| Tout marquer lu | `POST /notifications/read-all` | — | `200` ou `204` |

### E. CRM & Assistant IA (`crm.service.ts`, `ai.service.ts`)
| Action | Méthode & Route | Body envoyé | Réponse attendue |
| --- | --- | --- | --- |
| Teamspaces CRM | `GET /crm/teamspaces` | — *(header `X-Alter-Workspace`)* | `CrmTeamspace[]` |
| Accueil CRM | `GET /crm/dashboard?variant=classic\|monthly` | — *(header `X-Alter-Workspace`)* | `CrmDashboardPayload` |
| Prompt IA | `POST /ai/chat` | `{ prompt }` *(header `X-Alter-Workspace`)* | `{ reply: string }` |

Exemple `CrmDashboardPayload` :
```json
{
  "kpis": [
    { "label": "Mes affaires en cours", "value": "272" },
    { "label": "Affaires non traitées", "value": "304" },
    { "label": "Mes appels du jour", "value": "0" },
    { "label": "Mes pistes", "value": "120" }
  ],
  "tasks": [
    {
      "id": "t1",
      "subject": "Envoyer les supports de suivi",
      "dueDate": "23 nov. 2025",
      "status": "Non démarré",
      "priority": "Très haute"
    }
  ],
  "monthlySeries": [
    { "month": "Jan", "volumeK": 48, "activeDeals": 24 }
  ]
}
```

---

## 6. État des écrans côté métier

- **Prêts à brancher immédiatement** :
  - Authentification + restauration de session (`/auth/login`, `/auth/register`, `/auth/me`, `/auth/logout`)
  - Gestion multi-tenant des workspaces & membres (`/workspaces/*`)
  - Catalogue, installation/désinstallation d’applications & ordre du dock (`/apps/catalog`, `/workspaces/:id/apps/*`)
  - Notifications tenant-scopées (`/notifications/*`)
  - Assistant IA (`/ai/chat`)
  - Tableau de bord d’accueil CRM (`/crm/teamspaces`, `/crm/dashboard`)
- **En développement (Phase 1+)** :
  - Tous les sous-modules détaillés du CRM (`Pistes`, `Contacts`, `Affaires`, `Factures`, `Devis`, `Rapports`, `Analyses`, etc.) affichent l’écran `CrmEmptyDevState` (*« En développement »*) en attente de vos endpoints métier.
  - Les applications transversales (`Contact`, `Calendrier`, `Paramètres`, `Automatisation`) et `HelpDesk` déclenchent actuellement une notification toast sur le bureau en attendant leurs vues dédiées.
