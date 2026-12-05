import React from 'react';
import type { ThemeMode, ThemePreference } from '../../types';

interface AccountSettingsModalProps {
  theme: ThemeMode;
  themePreference: ThemePreference;
  displayEmail: string;
  workspacesCount: number;
  onThemePreferenceChange?: (pref: ThemePreference) => void;
  onLogout?: () => void;
  onClose: () => void;
}

export const AccountSettingsModal: React.FC<AccountSettingsModalProps> = ({
  theme,
  themePreference,
  displayEmail,
  workspacesCount,
  onThemePreferenceChange,
  onLogout,
  onClose,
}) => {
  const isDark = theme === 'dark';
  const borderSubtle = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(15, 23, 42, 0.08)';
  const textPrimary = isDark ? '#ffffff' : '#0f172a';
  const textSecondary = isDark ? 'rgba(255, 255, 255, 0.58)' : '#64748b';

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1050,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.55)',
        backdropFilter: 'blur(8px)',
        animation: 'fadeIn 0.18s ease',
        padding: 16,
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: 420,
          borderRadius: 24,
          padding: '26px',
          backgroundColor: 'var(--alter-glass-strong)',
          backdropFilter: 'blur(32px) saturate(190%)',
          border: isDark ? '1px solid rgba(255, 255, 255, 0.15)' : '1px solid rgba(255, 255, 255, 0.9)',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.5)',
          animation: 'fadeInScale 0.22s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
          <div>
            <h3 style={{ fontSize: 17, fontWeight: 700, margin: 0, color: textPrimary }}>Réglages du compte</h3>
            <span style={{ fontSize: 12, color: textSecondary }}>{displayEmail}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: 18,
              cursor: 'pointer',
              color: textSecondary,
              padding: 4,
              lineHeight: 1,
            }}
          >
            ✕
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {onThemePreferenceChange && (
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 8, color: textPrimary }}>
                Apparence de l'interface
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                {[
                  { id: 'system' as const, label: 'Système' },
                  { id: 'light' as const, label: 'Clair' },
                  { id: 'dark' as const, label: 'Sombre' },
                ].map((opt) => {
                  const active = themePreference === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onThemePreferenceChange(opt.id)}
                      style={{
                        height: 36,
                        borderRadius: 10,
                        border: active ? '1.5px solid #FF6B00' : `1px solid ${borderSubtle}`,
                        backgroundColor: active
                          ? 'rgba(255, 107, 0, 0.12)'
                          : isDark
                            ? 'rgba(255, 255, 255, 0.04)'
                            : 'rgba(15, 23, 42, 0.03)',
                        color: active ? '#FF6B00' : textPrimary,
                        fontSize: 12.5,
                        fontWeight: active ? 700 : 600,
                        cursor: 'pointer',
                      }}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div
            style={{
              padding: 12,
              borderRadius: 12,
              border: `1px solid ${borderSubtle}`,
              backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(15, 23, 42, 0.02)',
              fontSize: 12.5,
              color: textSecondary,
            }}
          >
            Vous appartenez à <strong style={{ color: textPrimary }}>{workspacesCount}</strong> espaces de travail actifs sur ALTER.
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, marginTop: 4 }}>
            {onLogout && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onLogout();
                }}
                style={{
                  height: 38,
                  padding: '0 14px',
                  borderRadius: 10,
                  border: '1px solid rgba(239, 68, 68, 0.3)',
                  backgroundColor: 'rgba(239, 68, 68, 0.08)',
                  color: '#ef4444',
                  fontSize: 12.5,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Se déconnecter
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              style={{
                marginLeft: 'auto',
                height: 38,
                padding: '0 18px',
                borderRadius: 10,
                border: 'none',
                backgroundColor: '#FF6B00',
                color: '#ffffff',
                fontSize: 12.5,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Fermer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
