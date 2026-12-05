import React, { useEffect, useState } from 'react';
import type { ThemeMode } from '../../types';

interface CrmTutorialStep {
  id: string;
  badge: string;
  title: string;
  description: string;
  targetId: string;
}

const CRM_TUTORIAL_STEPS: CrmTutorialStep[] = [
  {
    id: 'global-nav',
    badge: 'ÉTAPE 1 SUR 4',
    title: 'Navigation globale CRM',
    description:
      'Retrouvez en haut de la barre latérale l’accès principal à votre Accueil CRM ainsi qu’aux espaces Rapports, Analyses et Demandes.',
    targetId: 'alter-crm-sidebar-global',
  },
  {
    id: 'teamspace-folders',
    badge: 'ÉTAPE 2 SUR 4',
    title: 'Espaces d’équipe, dossiers & modules',
    description:
      'Filtrez les modules en direct, changez d’espace d’équipe ou gérez vos dossiers (Ventes, Activités, Catalogue) depuis le menu d’options « … ».',
    targetId: 'alter-crm-sidebar-teamspace',
  },
  {
    id: 'topbar-tools',
    badge: 'ÉTAPE 3 SUR 4',
    title: 'Recherche & actions rapides',
    description:
      'Recherchez des dossiers clients, créez un élément en un clic avec le bouton « + » ou relancez ce guide à tout moment.',
    targetId: 'alter-crm-topbar',
  },
  {
    id: 'workspace-content',
    badge: 'ÉTAPE 4 SUR 4',
    title: 'Accueil CRM & fonctionnalités modulaires',
    description:
      'Consultez vos indicateurs clés, tâches ouvertes et votre diagramme des ventes depuis l’Accueil. Chaque sous-fonctionnalité affiche son état En développement.',
    targetId: 'alter-crm-workspace',
  },
];

export const CrmTutorialOverlay: React.FC<{
  theme: ThemeMode;
  isOpen: boolean;
  onClose: () => void;
}> = ({ theme, isOpen, onClose }) => {
  const isDark = theme === 'dark';
  const [stepIndex, setStepIndex] = useState(0);
  const [rect, setRect] = useState<{ top: number; left: number; width: number; height: number } | null>(null);

  const step = CRM_TUTORIAL_STEPS[stepIndex];
  const isLast = stepIndex === CRM_TUTORIAL_STEPS.length - 1;

  useEffect(() => {
    if (isOpen) setStepIndex(0);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const measure = () => {
      const el = document.getElementById(step.targetId);
      if (el) {
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          setRect({ top: r.top, left: r.left, width: r.width, height: r.height });
          return;
        }
      }
      setRect(null);
    };
    measure();
    window.addEventListener('resize', measure);
    const t1 = setTimeout(measure, 60);
    return () => {
      window.removeEventListener('resize', measure);
      clearTimeout(t1);
    };
  }, [isOpen, stepIndex, step.targetId]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      } else if (e.key === 'ArrowRight' || e.key === 'Enter') {
        if (stepIndex < CRM_TUTORIAL_STEPS.length - 1) setStepIndex((p) => p + 1);
        else onClose();
      } else if (e.key === 'ArrowLeft') {
        if (stepIndex > 0) setStepIndex((p) => p - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [isOpen, stepIndex, onClose]);

  if (!isOpen) return null;

  const getCardPos = (): React.CSSProperties => {
    if (!rect) return { top: '50%', left: '50%', transform: 'translate(-50%, -50%)' };
    if (step.id === 'global-nav' || step.id === 'teamspace-folders') {
      return {
        top: Math.max(80, Math.min(rect.top + 12, window.innerHeight - 280)),
        left: Math.min(rect.left + rect.width + 20, window.innerWidth - 410),
      };
    }
    if (step.id === 'topbar-tools') {
      return { top: rect.top + rect.height + 16, left: '50%', transform: 'translateX(-50%)' };
    }
    return { top: Math.max(120, rect.top + 36), left: '50%', transform: 'translateX(-50%)' };
  };

  return (
    <>
      {rect && (
        <div
          style={{
            position: 'fixed',
            top: rect.top - 4,
            left: rect.left - 4,
            width: rect.width + 8,
            height: rect.height + 8,
            borderRadius: 16,
            border: '2px solid #FF6B00',
            boxShadow: '0 0 0 9999px rgba(4, 8, 18, 0.72), 0 0 28px rgba(255, 107, 0, 0.55)',
            pointerEvents: 'none',
            zIndex: 9050,
            transition: 'top 0.25s ease, left 0.25s ease, width 0.25s ease, height 0.25s ease',
          }}
        />
      )}

      <div
        role="dialog"
        aria-label="Tutoriel CRM"
        style={{
          position: 'fixed',
          ...getCardPos(),
          width: 390,
          maxWidth: 'calc(100vw - 32px)',
          borderRadius: 18,
          backgroundColor: isDark ? 'rgba(18, 22, 34, 0.96)' : 'rgba(255, 255, 255, 0.97)',
          backdropFilter: 'blur(32px) saturate(190%)',
          WebkitBackdropFilter: 'blur(32px) saturate(190%)',
          border: '1px solid rgba(255, 107, 0, 0.35)',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.45), 0 0 24px rgba(255, 107, 0, 0.2)',
          padding: '18px 20px 16px',
          color: 'var(--alter-text-primary)',
          zIndex: 9060,
          animation: 'fadeInScale 0.22s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 3,
            backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',
            borderTopLeftRadius: 18,
            borderTopRightRadius: 18,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${((stepIndex + 1) / CRM_TUTORIAL_STEPS.length) * 100}%`,
              background: 'linear-gradient(90deg, #FF6B00, #FFA149)',
              transition: 'width 0.25s ease',
            }}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <span
            style={{
              fontSize: 10.5,
              fontWeight: 800,
              letterSpacing: '0.06em',
              color: '#FF6B00',
              backgroundColor: 'rgba(255, 107, 0, 0.12)',
              padding: '3px 9px',
              borderRadius: 6,
            }}
          >
            {step.badge}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer le tutoriel"
            style={{
              width: 24,
              height: 24,
              borderRadius: '50%',
              border: 'none',
              backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.06)',
              color: isDark ? '#cbd5e1' : '#64748b',
              cursor: 'pointer',
              fontSize: 13,
              fontWeight: 700,
            }}
          >
            ×
          </button>
        </div>

        <div style={{ fontSize: 14.5, fontWeight: 800, marginBottom: 6 }}>{step.title}</div>
        <p style={{ margin: '0 0 16px 0', fontSize: 13, lineHeight: 1.55, color: isDark ? '#cbd5e1' : '#475569' }}>
          {step.description}
        </p>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingTop: 10,
            borderTop: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid rgba(15,23,42,0.07)',
          }}
        >
          <button
            type="button"
            onClick={onClose}
            style={{
              border: 'none',
              background: 'none',
              color: isDark ? '#94a3b8' : '#64748b',
              fontSize: 12,
              fontWeight: 600,
              cursor: 'pointer',
              padding: '4px 6px',
            }}
          >
            Passer
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            {CRM_TUTORIAL_STEPS.map((s, idx) => (
              <div
                key={s.id}
                onClick={() => setStepIndex(idx)}
                style={{
                  width: idx === stepIndex ? 16 : 6,
                  height: 6,
                  borderRadius: 3,
                  backgroundColor: idx === stepIndex ? '#FF6B00' : isDark ? 'rgba(255,255,255,0.2)' : 'rgba(15,23,42,0.16)',
                  cursor: 'pointer',
                  transition: 'width 0.2s ease',
                }}
              />
            ))}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {stepIndex > 0 && (
              <button
                type="button"
                onClick={() => setStepIndex((p) => p - 1)}
                style={{
                  padding: '6px 11px',
                  borderRadius: 8,
                  border: isDark ? '1px solid rgba(255,255,255,0.14)' : '1px solid #cbd5e1',
                  backgroundColor: 'transparent',
                  color: 'var(--alter-text-primary)',
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Précédent
              </button>
            )}
            <button
              type="button"
              onClick={() => (isLast ? onClose() : setStepIndex((p) => p + 1))}
              style={{
                padding: '6px 13px',
                borderRadius: 8,
                border: 'none',
                background: 'linear-gradient(135deg, #FF6B00 0%, #EA580C 100%)',
                color: '#ffffff',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {isLast ? 'Terminer' : 'Suivant'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
