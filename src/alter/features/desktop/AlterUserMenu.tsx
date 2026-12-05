import React, { useEffect, useState } from 'react';
import { formatShortcutParts } from '../../hooks/useDesktopPreferences';
import type {
  AccessibilitySettings,
  ShortcutAction,
  ThemeMode,
  ThemePreference,
  UserProfile,
  UserProfileStatus,
} from '../../types';

const PROFILE_STATUSES: Array<{ id: UserProfileStatus; label: string }> = [
  { id: 'online', label: 'En ligne' },
  { id: 'away', label: 'Absent' },
  { id: 'dnd', label: 'Ne pas déranger' },
  { id: 'offline', label: 'Hors ligne' },
];

const StatusIndicatorIcon: React.FC<{ status: UserProfileStatus; size?: number }> = ({ status, size = 14 }) => {
  if (status === 'online') {
    return (
      <div
        style={{
          width: size - 2,
          height: size - 2,
          borderRadius: '50%',
          backgroundColor: '#10B981',
          boxShadow: '0 0 6px rgba(16, 185, 129, 0.45)',
          flexShrink: 0,
        }}
      />
    );
  }
  if (status === 'away') {
    return (
      <svg viewBox="0 0 24 24" width={size} height={size} fill="#F59E0B" style={{ flexShrink: 0 }}>
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
      </svg>
    );
  }
  if (status === 'dnd') {
    return (
      <div
        style={{
          width: size,
          height: size,
          borderRadius: '50%',
          backgroundColor: '#EF4444',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <div style={{ width: size * 0.58, height: 2, backgroundColor: '#ffffff', borderRadius: 1 }} />
      </div>
    );
  }
  return (
    <div
      style={{
        width: size - 2,
        height: size - 2,
        borderRadius: '50%',
        border: '2px solid #94A3B8',
        backgroundColor: 'transparent',
        flexShrink: 0,
      }}
    />
  );
};

export const AvatarStatusBadge: React.FC<{ status: UserProfileStatus; isDark: boolean }> = ({ status, isDark }) => {
  const borderCol = isDark ? '#059669' : '#ffffff';

  if (status === 'online') {
    return (
      <div
        style={{
          position: 'absolute',
          bottom: -2,
          right: -2,
          width: 9,
          height: 9,
          borderRadius: '50%',
          backgroundColor: '#10B981',
          border: `2px solid ${borderCol}`,
        }}
      />
    );
  }
  if (status === 'away') {
    return (
      <div
        style={{
          position: 'absolute',
          bottom: -3,
          right: -3,
          width: 11,
          height: 11,
          borderRadius: '50%',
          backgroundColor: '#F59E0B',
          border: `1.5px solid ${borderCol}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <svg viewBox="0 0 24 24" width="6.5" height="6.5" fill="#ffffff">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      </div>
    );
  }
  if (status === 'dnd') {
    return (
      <div
        style={{
          position: 'absolute',
          bottom: -3,
          right: -3,
          width: 11,
          height: 11,
          borderRadius: '50%',
          backgroundColor: '#EF4444',
          border: `1.5px solid ${borderCol}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div style={{ width: 5.5, height: 1.5, backgroundColor: '#ffffff', borderRadius: 0.8 }} />
      </div>
    );
  }
  return (
    <div
      style={{
        position: 'absolute',
        bottom: -2,
        right: -2,
        width: 8,
        height: 8,
        borderRadius: '50%',
        backgroundColor: '#64748B',
        border: `2px solid ${borderCol}`,
      }}
    />
  );
};

export interface UserDropdownMenuProps {
  theme: ThemeMode;
  themePreference?: ThemePreference;
  onThemePreferenceChange?: (pref: ThemePreference) => void;
  user: UserProfile;
  workspaceName?: string;
  status: UserProfileStatus;
  onStatusChange: (newStatus: UserProfileStatus) => void;
  shortcuts: ShortcutAction[];
  onUpdateShortcut: (id: ShortcutAction['id'], updated: Partial<ShortcutAction>) => void;
  onResetShortcuts: () => void;
  accessibility: AccessibilitySettings;
  onUpdateAccessibility: (updated: Partial<AccessibilitySettings>) => void;
  onResetAccessibility: () => void;
  onLogout: () => void;
  onClose: () => void;
  onSwitchWorkspace?: () => void;
}

export const UserDropdownMenu: React.FC<UserDropdownMenuProps> = ({
  theme,
  themePreference = 'system',
  onThemePreferenceChange,
  user,
  workspaceName = 'eva-studio',
  status,
  onStatusChange,
  shortcuts,
  onUpdateShortcut,
  onResetShortcuts,
  accessibility,
  onUpdateAccessibility,
  onResetAccessibility,
  onLogout,
  onClose,
  onSwitchWorkspace,
}) => {
  const isDark = theme === 'dark';
  const [isStatusPickerOpen, setIsStatusPickerOpen] = useState(false);
  const [activePanel, setActivePanel] = useState<'main' | 'shortcuts' | 'accessibility'>('main');
  const [recordingId, setRecordingId] = useState<ShortcutAction['id'] | null>(null);

  const currentStatusConfig = PROFILE_STATUSES.find((s) => s.id === status) || PROFILE_STATUSES[0];

  useEffect(() => {
    if (!recordingId) return;

    const handleCaptureKey = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();

      if (e.key === 'Escape') {
        setRecordingId(null);
        return;
      }

      const ignoredKeys = ['Meta', 'Control', 'Alt', 'Shift', 'CapsLock', 'Tab'];
      if (ignoredKeys.includes(e.key)) return;

      const normalizedKey = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      onUpdateShortcut(recordingId, {
        key: normalizedKey,
        metaOrCtrl: e.metaKey || e.ctrlKey,
        alt: e.altKey,
        shift: e.shiftKey,
      });
      setRecordingId(null);
    };

    window.addEventListener('keydown', handleCaptureKey, true);
    return () => window.removeEventListener('keydown', handleCaptureKey, true);
  }, [recordingId, onUpdateShortcut]);

  return (
    <div
      style={{
        position: 'absolute',
        top: 44,
        right: 0,
        width: activePanel === 'main' ? 296 : 332,
        maxWidth: 'calc(100vw - 24px)',
        borderRadius: 22,
        backgroundColor: 'var(--alter-glass-strong)',
        backdropFilter: 'blur(40px) saturate(210%)',
        WebkitBackdropFilter: 'blur(40px) saturate(210%)',
        border: isDark ? '1px solid rgba(255, 255, 255, 0.14)' : '1px solid rgba(255, 255, 255, 0.95)',
        boxShadow: isDark
          ? '0 24px 60px rgba(0, 0, 0, 0.65), 0 8px 24px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.15)'
          : '0 24px 60px rgba(15, 23, 42, 0.14), 0 8px 24px rgba(15, 23, 42, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.95)',
        padding: '12px',
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        zIndex: 100,
        animation: 'fadeInScale 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
        userSelect: 'none',
      }}
    >
      {activePanel === 'main' && (
        <>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              padding: '4px 4px 8px 4px',
              borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid rgba(0, 0, 0, 0.06)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 11,
                    background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#ffffff',
                    fontSize: 14,
                    fontWeight: 800,
                    position: 'relative',
                    flexShrink: 0,
                  }}
                >
                  <span>{user.avatarInitials}</span>
                  <AvatarStatusBadge status={status} isDark={isDark} />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--alter-text-primary)', lineHeight: 1.25 }}>
                    {user.name}
                  </span>
                  <span style={{ fontSize: 11, color: isDark ? 'rgba(255, 255, 255, 0.5)' : '#64748b', lineHeight: 1.2 }}>
                    {user.email}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsStatusPickerOpen((prev) => !prev)}
                title="Modifier mon statut de disponibilité"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  padding: '3px 7px 3px 6px',
                  borderRadius: 9999,
                  backgroundColor: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.04)',
                  border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid rgba(0, 0, 0, 0.06)',
                  color: isDark ? 'rgba(255, 255, 255, 0.8)' : '#334155',
                  fontSize: 11,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <StatusIndicatorIcon status={status} size={10} />
                <span>{currentStatusConfig.label}</span>
                <span style={{ fontSize: 9, opacity: 0.6, transform: isStatusPickerOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.16s ease' }}>
                  ▼
                </span>
              </button>
            </div>

            {isStatusPickerOpen && (
              <div
                style={{
                  marginTop: 4,
                  padding: 4,
                  borderRadius: 12,
                  backgroundColor: isDark ? 'rgba(0, 0, 0, 0.25)' : 'rgba(0, 0, 0, 0.03)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 2,
                  border: isDark ? '1px solid rgba(255, 255, 255, 0.06)' : '1px solid rgba(0, 0, 0, 0.04)',
                }}
              >
                {PROFILE_STATUSES.map((item) => {
                  const isSelected = status === item.id;
                  return (
                    <div
                      key={item.id}
                      onClick={() => {
                        onStatusChange(item.id);
                        setIsStatusPickerOpen(false);
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '6px 8px',
                        borderRadius: 8,
                        cursor: 'pointer',
                        backgroundColor: isSelected
                          ? isDark
                            ? 'rgba(255, 255, 255, 0.1)'
                            : 'rgba(255, 255, 255, 0.9)'
                          : 'transparent',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                        <StatusIndicatorIcon status={item.id} size={11} />
                        <span style={{ fontSize: 11.5, fontWeight: isSelected ? 700 : 500, color: 'var(--alter-text-primary)' }}>
                          {item.label}
                        </span>
                      </div>
                      {isSelected && (
                        <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="#10B981" strokeWidth="3">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div
            style={{
              borderRadius: 14,
              padding: '8px 12px',
              backgroundColor: isDark ? 'rgba(255, 255, 255, 0.04)' : 'rgba(0, 0, 0, 0.03)',
              border: isDark ? '1px solid rgba(255, 255, 255, 0.07)' : '1px solid rgba(0, 0, 0, 0.05)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
            }}
          >
            <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--alter-text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {workspaceName}
            </span>

            {onSwitchWorkspace && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onSwitchWorkspace();
                }}
                style={{
                  padding: '4px 8px',
                  borderRadius: 8,
                  backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#ffffff',
                  border: isDark ? '1px solid rgba(255, 255, 255, 0.12)' : '1px solid rgba(0, 0, 0, 0.08)',
                  color: isDark ? '#ffffff' : '#1e293b',
                  fontSize: 11,
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  flexShrink: 0,
                }}
              >
                <span>Changer</span>
                <span style={{ color: '#FF6B00', fontSize: 12 }}>⇄</span>
              </button>
            )}
          </div>

          <div
            style={{
              borderRadius: 14,
              padding: 10,
              backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)',
              border: isDark ? '1px solid rgba(255, 255, 255, 0.06)' : '1px solid rgba(0, 0, 0, 0.04)',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: isDark ? 'rgba(255, 255, 255, 0.45)' : '#64748b' }}>
              Apparence
            </span>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', backgroundColor: isDark ? 'rgba(0, 0, 0, 0.35)' : 'rgba(0, 0, 0, 0.06)', borderRadius: 10, padding: 3, gap: 2 }}>
              {[
                { id: 'light' as const, label: 'Clair' },
                { id: 'dark' as const, label: 'Sombre' },
                { id: 'system' as const, label: 'Système' },
              ].map((opt) => {
                const active = themePreference === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onThemePreferenceChange?.(opt.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '6px 0',
                      borderRadius: 7,
                      border: 'none',
                      cursor: 'pointer',
                      fontSize: 11,
                      fontWeight: active ? 700 : 500,
                      color: active ? (isDark ? '#ffffff' : '#0f172a') : isDark ? 'rgba(255, 255, 255, 0.6)' : '#64748b',
                      backgroundColor: active ? (isDark ? 'rgba(255, 255, 255, 0.16)' : '#ffffff') : 'transparent',
                      boxShadow: active ? '0 1px 4px rgba(0,0,0,0.18)' : 'none',
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <button
              type="button"
              onClick={() => setActivePanel('shortcuts')}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '7px 10px',
                borderRadius: 10,
                border: 'none',
                backgroundColor: 'transparent',
                cursor: 'pointer',
                color: 'var(--alter-text-primary)',
                fontSize: 12,
                fontWeight: 600,
                textAlign: 'left',
              }}
            >
              <span>Raccourcis clavier</span>
              <span style={{ fontSize: 13, opacity: 0.45 }}>›</span>
            </button>

            <button
              type="button"
              onClick={() => setActivePanel('accessibility')}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '7px 10px',
                borderRadius: 10,
                border: 'none',
                backgroundColor: 'transparent',
                cursor: 'pointer',
                color: 'var(--alter-text-primary)',
                fontSize: 12,
                fontWeight: 600,
                textAlign: 'left',
              }}
            >
              <span>Accessibilité</span>
              <span style={{ fontSize: 13, opacity: 0.45 }}>›</span>
            </button>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '7px 10px',
                borderRadius: 10,
                cursor: 'pointer',
                color: 'var(--alter-text-primary)',
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              <span>Aide & Support</span>
            </div>
          </div>

          <div style={{ height: 1, backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)' }} />

          <button
            type="button"
            onClick={() => {
              onClose();
              onLogout();
            }}
            style={{
              width: '100%',
              padding: '8px 10px',
              borderRadius: 11,
              backgroundColor: isDark ? 'rgba(239, 68, 68, 0.1)' : 'rgba(239, 68, 68, 0.07)',
              border: isDark ? '1px solid rgba(239, 68, 68, 0.2)' : '1px solid rgba(239, 68, 68, 0.15)',
              color: '#EF4444',
              fontSize: 12,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            Se déconnecter
          </button>
        </>
      )}

      {activePanel === 'shortcuts' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 8, borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid rgba(0, 0, 0, 0.06)' }}>
            <button
              type="button"
              onClick={() => {
                setRecordingId(null);
                setActivePanel('main');
              }}
              style={{ background: 'none', border: 'none', padding: 0, display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700, color: 'var(--alter-text-primary)', cursor: 'pointer' }}
            >
              <span>‹</span>
              <span>Raccourcis clavier</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setRecordingId(null);
                onResetShortcuts();
              }}
              style={{ background: 'none', border: 'none', padding: 0, fontSize: 11, fontWeight: 600, color: '#FF6B00', cursor: 'pointer' }}
            >
              Réinitialiser
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {shortcuts.map((sc) => {
              const isRecording = recordingId === sc.id;
              const parts = formatShortcutParts(sc);
              return (
                <div
                  key={sc.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 10px',
                    borderRadius: 12,
                    backgroundColor: isDark ? 'rgba(255, 255, 255, 0.04)' : 'rgba(15, 23, 42, 0.03)',
                    border: isRecording ? '1px solid #FF6B00' : isDark ? '1px solid rgba(255, 255, 255, 0.07)' : '1px solid rgba(0, 0, 0, 0.05)',
                  }}
                >
                  <span style={{ fontSize: 12, fontWeight: 600, color: isDark ? '#f1f5f9' : '#1e293b' }}>{sc.label}</span>
                  <button
                    type="button"
                    onClick={() => setRecordingId(isRecording ? null : sc.id)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      padding: '3px 7px',
                      borderRadius: 8,
                      border: isRecording ? '1px solid #FF6B00' : isDark ? '1px solid rgba(255, 255, 255, 0.12)' : '1px solid rgba(0, 0, 0, 0.1)',
                      backgroundColor: isRecording ? 'rgba(255, 107, 0, 0.16)' : isDark ? 'rgba(0, 0, 0, 0.35)' : '#ffffff',
                      cursor: 'pointer',
                    }}
                  >
                    {isRecording ? (
                      <span style={{ fontSize: 10.5, fontWeight: 700, color: '#FF6B00' }}>Appuyez...</span>
                    ) : (
                      parts.map((part, i) => (
                        <kbd
                          key={`${sc.id}-${i}`}
                          style={{
                            minWidth: 18,
                            height: 18,
                            padding: '0 4px',
                            borderRadius: 4,
                            fontSize: 10.5,
                            fontWeight: 700,
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(15, 23, 42, 0.06)',
                            color: isDark ? '#e2e8f0' : '#334155',
                          }}
                        >
                          {part}
                        </kbd>
                      ))
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activePanel === 'accessibility' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 8, borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid rgba(0, 0, 0, 0.06)' }}>
            <button
              type="button"
              onClick={() => setActivePanel('main')}
              style={{ background: 'none', border: 'none', padding: 0, display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700, color: 'var(--alter-text-primary)', cursor: 'pointer' }}
            >
              <span>‹</span>
              <span>Accessibilité</span>
            </button>
            <button
              type="button"
              onClick={onResetAccessibility}
              style={{ background: 'none', border: 'none', padding: 0, fontSize: 11, fontWeight: 600, color: '#FF6B00', cursor: 'pointer' }}
            >
              Réinitialiser
            </button>
          </div>

          <div style={{ borderRadius: 12, padding: '9px 10px', backgroundColor: isDark ? 'rgba(255, 255, 255, 0.04)' : 'rgba(15, 23, 42, 0.03)', display: 'flex', flexDirection: 'column', gap: 7 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: isDark ? '#f1f5f9' : '#1e293b' }}>Taille du texte</span>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 4, padding: 3, borderRadius: 9, backgroundColor: isDark ? 'rgba(0, 0, 0, 0.32)' : 'rgba(0, 0, 0, 0.05)' }}>
              {[
                { id: 'normal' as const, label: 'Normal' },
                { id: 'large' as const, label: 'Grand' },
                { id: 'xlarge' as const, label: 'Très grand' },
              ].map((opt) => {
                const active = accessibility.textScale === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdateAccessibility({ textScale: opt.id })}
                    style={{
                      padding: '5px 4px',
                      borderRadius: 7,
                      border: 'none',
                      fontSize: 11,
                      fontWeight: active ? 700 : 500,
                      cursor: 'pointer',
                      backgroundColor: active ? (isDark ? '#FF6B00' : '#ffffff') : 'transparent',
                      color: active ? (isDark ? '#ffffff' : '#FF6B00') : isDark ? 'rgba(255, 255, 255, 0.65)' : '#64748b',
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {[
            { key: 'highContrast' as const, title: 'Contraste élevé', subtitle: 'Renforce les bordures et la lisibilité', value: accessibility.highContrast },
            { key: 'reduceMotion' as const, title: 'Réduire les animations', subtitle: 'Limite les transitions et mouvements', value: accessibility.reduceMotion },
            { key: 'dyslexiaFont' as const, title: 'Lisibilité renforcée', subtitle: 'Espacement accru et police adaptée', value: accessibility.dyslexiaFont },
            { key: 'enhancedFocus' as const, title: 'Focus clavier visible', subtitle: 'Contours nets pour navigation au clavier', value: accessibility.enhancedFocus },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              role="switch"
              aria-checked={item.value}
              onClick={() => onUpdateAccessibility({ [item.key]: !item.value })}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
                padding: '8px 10px',
                borderRadius: 12,
                textAlign: 'left',
                cursor: 'pointer',
                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.04)' : 'rgba(15, 23, 42, 0.03)',
                border: item.value ? '1px solid rgba(255, 107, 0, 0.45)' : '1px solid rgba(15, 23, 42, 0.05)',
              }}
            >
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: isDark ? '#f1f5f9' : '#1e293b' }}>{item.title}</div>
                <div style={{ fontSize: 10.5, color: isDark ? 'rgba(255, 255, 255, 0.5)' : '#64748b' }}>{item.subtitle}</div>
              </div>
              <span style={{ width: 34, height: 20, borderRadius: 9999, padding: 2, flexShrink: 0, display: 'inline-flex', alignItems: 'center', backgroundColor: item.value ? '#FF6B00' : 'rgba(148,163,184,0.35)' }}>
                <span style={{ width: 16, height: 16, borderRadius: '50%', backgroundColor: '#ffffff', transform: item.value ? 'translateX(14px)' : 'translateX(0)', transition: 'transform 0.2s ease' }} />
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
