import React, { useMemo, useState } from 'react';
import { AlterLogoA } from '../../components/AlterLogoA';
import { DEFAULT_SHORTCUTS, formatShortcutParts } from '../../hooks/useDesktopPreferences';
import type {
  AccessibilitySettings,
  NotificationItem,
  ShortcutAction,
  ThemeMode,
  ThemePreference,
  UserProfile,
  UserProfileStatus,
} from '../../types';
import { AlterNotificationCenter } from './AlterNotificationCenter';
import { AvatarStatusBadge, UserDropdownMenu } from './AlterUserMenu';
import { LiveClock } from './LiveClock';

interface DesktopHeaderProps {
  theme: ThemeMode;
  themePreference: ThemePreference;
  onThemePreferenceChange?: (pref: ThemePreference) => void;
  user: UserProfile;
  workspaceName: string;
  userStatus: UserProfileStatus;
  onStatusChange: (status: UserProfileStatus) => void;
  notifications: NotificationItem[];
  isNotificationsOpen: boolean;
  onToggleNotifications: () => void;
  onCloseNotifications: () => void;
  onMarkAllRead: () => void;
  onMarkRead: (id: string) => void;
  shortcuts: ShortcutAction[];
  onUpdateShortcut: (id: ShortcutAction['id'], updated: Partial<ShortcutAction>) => void;
  onResetShortcuts: () => void;
  accessibility: AccessibilitySettings;
  onUpdateAccessibility: (updated: Partial<AccessibilitySettings>) => void;
  onResetAccessibility: () => void;
  onOpenSearch: () => void;
  onLogout: () => void;
  onSwitchWorkspace?: () => void;
}

export const DesktopHeader: React.FC<DesktopHeaderProps> = React.memo(
  ({
    theme,
    themePreference,
    onThemePreferenceChange,
    user,
    workspaceName,
    userStatus,
    onStatusChange,
    notifications,
    isNotificationsOpen,
    onToggleNotifications,
    onCloseNotifications,
    onMarkAllRead,
    onMarkRead,
    shortcuts,
    onUpdateShortcut,
    onResetShortcuts,
    accessibility,
    onUpdateAccessibility,
    onResetAccessibility,
    onOpenSearch,
    onLogout,
    onSwitchWorkspace,
  }) => {
    const isDark = theme === 'dark';
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

    const searchShortcutParts = useMemo(
      () => formatShortcutParts(shortcuts.find((s) => s.id === 'search') || DEFAULT_SHORTCUTS[0]),
      [shortcuts]
    );

    const capsuleStyle: React.CSSProperties = {
      pointerEvents: 'auto',
      borderRadius: 9999,
      backgroundColor: isDark ? 'rgba(18, 20, 28, 0.76)' : 'rgba(255, 255, 255, 0.78)',
      backdropFilter: 'blur(28px) saturate(190%)',
      WebkitBackdropFilter: 'blur(28px) saturate(190%)',
      border: isDark ? '1px solid rgba(255, 255, 255, 0.12)' : '1px solid rgba(255, 255, 255, 0.85)',
      boxShadow: isDark
        ? '0 10px 30px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.15)'
        : '0 10px 30px rgba(0, 20, 50, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.95)',
      display: 'flex',
      alignItems: 'center',
    };

    return (
      <header
        id="alter-topbar-container"
        style={{
          position: 'fixed',
          top: 14,
          left: 20,
          right: 20,
          zIndex: 85,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pointerEvents: 'none',
        }}
      >
        <div style={{ ...capsuleStyle, padding: '6px 14px 6px 12px', gap: 8 }}>
          <AlterLogoA size={20} glow />
          <span
            style={{
              fontSize: 13.5,
              fontWeight: 800,
              letterSpacing: '0.05em',
              color: 'var(--alter-text-primary)',
              userSelect: 'none',
            }}
          >
            ALTER
          </span>
        </div>

        <div
          onClick={onOpenSearch}
          title="Recherche globale (⌘K)"
          style={{
            ...capsuleStyle,
            position: 'absolute',
            left: '50%',
            transform: 'translateX(-50%)',
            justifyContent: 'space-between',
            gap: 12,
            width: 340,
            maxWidth: 'calc(100vw - 360px)',
            height: 38,
            padding: '0 12px 0 14px',
            cursor: 'pointer',
            userSelect: 'none',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={isDark ? 'rgba(255, 255, 255, 0.5)' : '#64748b'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <span style={{ fontSize: 12.5, fontWeight: 500, color: isDark ? 'rgba(255, 255, 255, 0.55)' : '#64748b', letterSpacing: '-0.01em' }}>
              Recherchez n’importe quoi. . .
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            {searchShortcutParts.map((part, idx) => (
              <kbd
                key={`search-kbd-${idx}`}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minWidth: 18,
                  height: 18,
                  padding: '0 4px',
                  fontSize: 10,
                  fontWeight: 700,
                  borderRadius: 4,
                  backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.05)',
                  border: isDark ? '1px solid rgba(255, 255, 255, 0.12)' : '1px solid rgba(0, 0, 0, 0.08)',
                  color: isDark ? 'rgba(255, 255, 255, 0.65)' : '#64748b',
                }}
              >
                {part}
              </kbd>
            ))}
          </div>
        </div>

        <div style={{ ...capsuleStyle, padding: '5px 12px 5px 14px', gap: 10 }}>
          <LiveClock isDark={isDark} />

          <AlterNotificationCenter
            isDark={isDark}
            isOpen={isNotificationsOpen}
            notifications={notifications}
            onToggle={onToggleNotifications}
            onClose={onCloseNotifications}
            onMarkAllRead={onMarkAllRead}
            onMarkRead={onMarkRead}
          />

          <div style={{ position: 'relative' }}>
            <div
              onClick={() => setIsUserMenuOpen((prev) => !prev)}
              style={{
                width: 28,
                height: 28,
                borderRadius: 8,
                backgroundColor: '#059669',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff',
                fontSize: 13,
                fontWeight: 800,
                cursor: 'pointer',
                position: 'relative',
                boxShadow: '0 2px 6px rgba(5, 150, 105, 0.35)',
              }}
            >
              <span>{user.avatarInitials}</span>
              <AvatarStatusBadge status={userStatus} isDark={isDark} />
            </div>

            {isUserMenuOpen && (
              <>
                <div style={{ position: 'fixed', inset: 0, zIndex: 95 }} onClick={() => setIsUserMenuOpen(false)} />
                <UserDropdownMenu
                  theme={theme}
                  themePreference={themePreference}
                  onThemePreferenceChange={onThemePreferenceChange}
                  user={user}
                  workspaceName={workspaceName}
                  status={userStatus}
                  onStatusChange={onStatusChange}
                  shortcuts={shortcuts}
                  onUpdateShortcut={onUpdateShortcut}
                  onResetShortcuts={onResetShortcuts}
                  accessibility={accessibility}
                  onUpdateAccessibility={onUpdateAccessibility}
                  onResetAccessibility={onResetAccessibility}
                  onLogout={onLogout}
                  onClose={() => setIsUserMenuOpen(false)}
                  onSwitchWorkspace={onSwitchWorkspace}
                />
              </>
            )}
          </div>
        </div>
      </header>
    );
  }
);
