import React from 'react';
import type { ThemeMode } from '../../types';

export const CrmEmptyDevState: React.FC<{
  theme: ThemeMode;
  title: string;
  category: string;
  onBackHome: () => void;
}> = ({ theme, title, category, onBackHome }) => {
  const isDark = theme === 'dark';

  return (
    <div
      style={{
        flex: 1,
        minHeight: 360,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: 32,
        gap: 12,
      }}
    >
      <span
        style={{
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          padding: '4px 11px',
          borderRadius: 9999,
          backgroundColor: 'rgba(255, 107, 0, 0.12)',
          color: '#FF6B00',
          border: '1px solid rgba(255, 107, 0, 0.25)',
        }}
      >
        En développement
      </span>

      <h3
        style={{
          margin: 0,
          fontSize: 20,
          fontWeight: 800,
          color: 'var(--alter-text-primary)',
          letterSpacing: '-0.02em',
        }}
      >
        {title}
      </h3>

      <p style={{ margin: 0, fontSize: 13, color: isDark ? '#94a3b8' : '#64748b', maxWidth: 340, lineHeight: 1.5 }}>
        {category} — cette fonctionnalité est actuellement en développement.
      </p>

      <button
        type="button"
        onClick={onBackHome}
        style={{
          marginTop: 8,
          padding: '7px 14px',
          borderRadius: 9,
          border: isDark ? '1px solid rgba(255,255,255,0.12)' : '1px solid #cbd5e1',
          backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#ffffff',
          color: isDark ? '#e2e8f0' : '#334155',
          fontSize: 12,
          fontWeight: 600,
          cursor: 'pointer',
        }}
      >
        ← Retour à l’accueil CRM
      </button>
    </div>
  );
};
