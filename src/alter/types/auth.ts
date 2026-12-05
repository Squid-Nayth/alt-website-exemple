// ── Types Authentification & Profil Utilisateur ────────────────────────────

export type UserProfileStatus = 'online' | 'away' | 'dnd' | 'offline';

export interface UserProfile {
  id: string;
  name: string;
  username?: string;
  email: string;
  avatarInitials: string;
  status: UserProfileStatus;
}

export interface AuthCredentials {
  emailOrUsername: string;
  password: string;
  name?: string;
  username?: string;
}

export interface AuthSession {
  token: string;
  user: UserProfile;
}
