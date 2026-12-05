import React, { useState } from 'react';
import type { CreateWorkspacePayload, ThemeMode } from '../../types';
import { getWorkspaceInitials, WORKSPACE_ACCENT_PALETTE } from './workspaceUtils';

interface WorkspaceCreateModalProps {
  theme: ThemeMode;
  onClose: () => void;
  onCreate: (payload: CreateWorkspacePayload) => Promise<unknown>;
}

export const WorkspaceCreateModal: React.FC<WorkspaceCreateModalProps> = ({
  theme,
  onClose,
  onCreate,
}) => {
  const isDark = theme === 'dark';
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [accentColor, setAccentColor] = useState('#FF6B00');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const borderSubtle = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(15, 23, 42, 0.08)';
  const textPrimary = isDark ? '#ffffff' : '#0f172a';
  const textSecondary = isDark ? 'rgba(255, 255, 255, 0.58)' : '#64748b';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed || isSubmitting) return;
    setIsSubmitting(true);
    try {
      await onCreate({ name: trimmed, description, accentColor });
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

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
          maxWidth: 440,
          borderRadius: 24,
          padding: '28px 26px',
          backgroundColor: 'var(--alter-glass-strong)',
          backdropFilter: 'blur(32px) saturate(190%)',
          border: isDark ? '1px solid rgba(255, 255, 255, 0.15)' : '1px solid rgba(255, 255, 255, 0.9)',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.5)',
          animation: 'fadeInScale 0.22s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: accentColor,
                color: '#ffffff',
                fontSize: 13,
                fontWeight: 800,
              }}
            >
              {getWorkspaceInitials(name || 'NE')}
            </div>
            <div>
              <h3 style={{ fontSize: 17, fontWeight: 700, margin: 0, color: textPrimary }}>
                Créer un espace
              </h3>
              <span style={{ fontSize: 11.5, color: textSecondary }}>Nouvel environnement de travail</span>
            </div>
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

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6, color: textPrimary }}>
              Nom de l'espace de travail *
            </label>
            <input
              type="text"
              required
              autoFocus
              placeholder="ex: Design Studio, Acme Corp..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={{
                width: '100%',
                height: 40,
                borderRadius: 10,
                padding: '0 12px',
                fontSize: 13,
                border: `1px solid ${borderSubtle}`,
                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.03)',
                color: textPrimary,
                outline: 'none',
              }}
              onFocus={(e) => (e.currentTarget.style.borderColor = '#FF6B00')}
              onBlur={(e) => (e.currentTarget.style.borderColor = borderSubtle)}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6, color: textPrimary }}>
              Description (optionnel)
            </label>
            <input
              type="text"
              placeholder="ex: Département marketing, filiale suisse..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              style={{
                width: '100%',
                height: 40,
                borderRadius: 10,
                padding: '0 12px',
                fontSize: 13,
                border: `1px solid ${borderSubtle}`,
                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.03)',
                color: textPrimary,
                outline: 'none',
              }}
              onFocus={(e) => (e.currentTarget.style.borderColor = '#FF6B00')}
              onBlur={(e) => (e.currentTarget.style.borderColor = borderSubtle)}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 8, color: textPrimary }}>
              Couleur d'identification
            </label>
            <div style={{ display: 'flex', gap: 10 }}>
              {WORKSPACE_ACCENT_PALETTE.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setAccentColor(color)}
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    backgroundColor: color,
                    border: accentColor === color ? `3px solid ${textPrimary}` : '2px solid transparent',
                    cursor: 'pointer',
                    transition: 'transform 0.15s ease',
                    transform: accentColor === color ? 'scale(1.1)' : 'scale(1)',
                  }}
                />
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                flex: 1,
                height: 40,
                borderRadius: 10,
                border: `1px solid ${borderSubtle}`,
                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.04)',
                color: isDark ? '#ffffff' : '#334155',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              style={{
                flex: 1,
                height: 40,
                borderRadius: 10,
                border: 'none',
                backgroundImage: 'linear-gradient(135deg, #FF7A00 0%, #FF5100 100%)',
                color: '#ffffff',
                fontSize: 13,
                fontWeight: 700,
                cursor: isSubmitting ? 'wait' : 'pointer',
                boxShadow: '0 4px 14px rgba(255, 107, 0, 0.4)',
              }}
            >
              {isSubmitting ? 'Création...' : "Créer l'espace"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
