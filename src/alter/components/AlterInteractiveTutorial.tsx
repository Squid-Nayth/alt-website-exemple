import React, { useEffect, useState } from 'react';
import type { ThemeMode } from '../types';

export interface AlterInteractiveTutorialProps {
  theme: ThemeMode;
  isOpen: boolean;
  onClose: () => void;
  onOpenAppStore?: () => void;
  onOpenAi?: () => void;
  dockPosition?: 'bottom' | 'left' | 'right';
  desktopLayout?: 'vertical' | 'horizontal';
}

interface TutorialStep {
  id: string;
  badge: string;
  description: string;
  targetArea: 'topbar' | 'desktop_apps' | 'dock' | 'apps_store' | 'ai_assistant';
  actionLabel?: string;
}

const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 'topbar',
    badge: 'ÉTAPE 1 SUR 5',
    description:
      'La barre de navigation regroupe l’heure en direct, la recherche globale par commande clavier ainsi que votre profil utilisateur pour gérer votre statut et votre espace de travail.',
    targetArea: 'topbar',
  },
  {
    id: 'desktop_apps',
    badge: 'ÉTAPE 2 SUR 5',
    description:
      'Vos applications sont regroupées au centre de l’écran. Cliquez sur une application pour l’ouvrir ou utilisez l’icône d’épingle au survol pour l’ajouter à la barre inférieure.',
    targetArea: 'desktop_apps',
  },
  {
    id: 'dock',
    badge: 'ÉTAPE 3 SUR 5',
    description:
      'La barre inférieure regroupe vos applications favorites. Vous pouvez réordonner vos raccourcis par simple glisser-déposer.',
    targetArea: 'dock',
  },
  {
    id: 'apps_store',
    badge: 'ÉTAPE 4 SUR 5',
    description:
      'Le centre d’applications sur le dock vous permet de découvrir et d’installer de nouvelles applications selon vos besoins.',
    targetArea: 'apps_store',
    actionLabel: 'Ouvrir la gestion des applications',
  },
  {
    id: 'ai_assistant',
    badge: 'ÉTAPE 5 SUR 5',
    description:
      'L’assistant IA est accessible en cliquant sur l’orbe orangé pour vous assister et automatiser vos tâches.',
    targetArea: 'ai_assistant',
    actionLabel: 'Ouvrir l’assistant IA',
  },
];

export const AlterInteractiveTutorial: React.FC<AlterInteractiveTutorialProps> = ({
  theme,
  isOpen,
  onClose,
  onOpenAppStore,
  onOpenAi,
  dockPosition = 'bottom',
  desktopLayout = 'vertical',
}) => {
  const isDark = theme === 'dark';
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [targetRect, setTargetRect] = useState<{ top: number; left: number; width: number; height: number } | null>(null);

  const currentStep = TUTORIAL_STEPS[currentStepIndex];
  const isLastStep = currentStepIndex === TUTORIAL_STEPS.length - 1;

  useEffect(() => {
    if (!isOpen) return;

    const measureTarget = () => {
      let el: HTMLElement | null = null;
      switch (currentStep.targetArea) {
        case 'topbar':
          el = document.getElementById('alter-topbar-container');
          break;
        case 'desktop_apps': {
          const container = document.getElementById('alter-desktop-apps-container');
          const appItems = document.querySelectorAll('.alter-desktop-app-item, [data-app-id]');
          if (appItems.length > 0) {
            let minTop = Infinity;
            let minLeft = Infinity;
            let maxBottom = -Infinity;
            let maxRight = -Infinity;
            appItems.forEach((item) => {
              const r = item.getBoundingClientRect();
              if (r.width > 0 && r.height > 0) {
                if (r.top < minTop) minTop = r.top;
                if (r.left < minLeft) minLeft = r.left;
                if (r.bottom > maxBottom) maxBottom = r.bottom;
                if (r.right > maxRight) maxRight = r.right;
              }
            });
            if (minTop < Infinity) {
              setTargetRect({
                top: minTop,
                left: minLeft,
                width: maxRight - minLeft,
                height: maxBottom - minTop,
              });
              return;
            }
          }
          el = container;
          break;
        }
        case 'dock':
          el = document.getElementById('alter-dock-container');
          break;
        case 'apps_store':
          el =
            document.getElementById('alter-dock-item-apps') ||
            (document.querySelector('[data-dock-id="apps"]') as HTMLElement | null) ||
            document.getElementById('alter-desktop-app-apps') ||
            (document.querySelector('[data-app-id="apps"]') as HTMLElement | null);
          break;
        case 'ai_assistant':
          el = document.getElementById('alter-floating-ai-mascot');
          break;
      }

      if (el) {
        const rect = el.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          setTargetRect({ top: rect.top, left: rect.left, width: rect.width, height: rect.height });
          return;
        }
      }
      setTargetRect(null);
    };

    measureTarget();
    window.addEventListener('resize', measureTarget);
    const t1 = setTimeout(measureTarget, 50);
    const t2 = setTimeout(measureTarget, 180);

    return () => {
      window.removeEventListener('resize', measureTarget);
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [isOpen, currentStepIndex, currentStep.targetArea, desktopLayout, dockPosition]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' || e.key === 'Enter') {
        if (currentStepIndex < TUTORIAL_STEPS.length - 1) setCurrentStepIndex((prev) => prev + 1);
        else onClose();
      } else if (e.key === 'ArrowLeft') {
        if (currentStepIndex > 0) setCurrentStepIndex((prev) => prev - 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, currentStepIndex, onClose]);

  if (!isOpen) return null;

  const getSpotlightStyle = (): React.CSSProperties => {
    const base: React.CSSProperties = {
      position: 'fixed',
      border: '2px solid #FF6B00',
      boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.72), 0 0 28px rgba(255, 107, 0, 0.65)',
      pointerEvents: 'none',
      zIndex: 9005,
      transition: 'top 0.25s cubic-bezier(0.16, 1, 0.3, 1), left 0.25s cubic-bezier(0.16, 1, 0.3, 1), width 0.25s ease, height 0.25s ease',
    };

    if (targetRect) {
      const pad = currentStep.targetArea === 'desktop_apps' ? 10 : currentStep.targetArea === 'apps_store' || currentStep.targetArea === 'ai_assistant' ? 6 : 4;
      return {
        ...base,
        top: Math.max(6, targetRect.top - pad),
        left: Math.max(8, targetRect.left - pad),
        width: targetRect.width + pad * 2,
        height: targetRect.height + pad * 2,
        borderRadius:
          currentStep.targetArea === 'dock'
            ? 9999
            : currentStep.targetArea === 'ai_assistant'
              ? '50%'
              : currentStep.targetArea === 'apps_store'
                ? 16
                : 24,
      };
    }

    switch (currentStep.targetArea) {
      case 'topbar':
        return { ...base, top: 10, left: 14, right: 14, height: 54, borderRadius: 24 };
      case 'desktop_apps':
        return { ...base, top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: Math.min(620, window.innerWidth - 60), height: 300, borderRadius: 24 };
      case 'dock':
        return { ...base, bottom: 14, left: '50%', transform: 'translateX(-50%)', width: 440, height: 72, borderRadius: 9999 };
      case 'apps_store':
        return { ...base, bottom: 18, left: 'calc(50% + 40px)', transform: 'translateX(-50%)', width: 52, height: 52, borderRadius: 16 };
      case 'ai_assistant':
        return { ...base, bottom: 18, right: 22, width: 64, height: 64, borderRadius: '50%' };
    }
  };

  const getCardStyle = (): React.CSSProperties => {
    switch (currentStep.targetArea) {
      case 'topbar':
        return { top: targetRect ? targetRect.top + targetRect.height + 16 : 80, left: '50%', transform: 'translateX(-50%)' };
      case 'desktop_apps':
        if (targetRect && window.innerHeight - (targetRect.top + targetRect.height) > 210) {
          return { top: targetRect.top + targetRect.height + 20, left: '50%', transform: 'translateX(-50%)' };
        }
        return { bottom: 24, left: '50%', transform: 'translateX(-50%)' };
      case 'dock':
      case 'apps_store':
        return { bottom: targetRect ? Math.max(90, window.innerHeight - targetRect.top + 18) : 100, left: '50%', transform: 'translateX(-50%)' };
      case 'ai_assistant':
        return { bottom: 30, right: targetRect ? Math.max(90, window.innerWidth - targetRect.left + 24) : 100 };
    }
  };

  return (
    <>
      <div style={getSpotlightStyle()} />
      <div
        role="dialog"
        aria-label="Tutoriel interactif ALTER"
        style={{
          position: 'fixed',
          ...getCardStyle(),
          width: 420,
          maxWidth: 'calc(100vw - 32px)',
          borderRadius: 18,
          backgroundColor: isDark ? 'rgba(18, 22, 34, 0.96)' : 'rgba(255, 255, 255, 0.97)',
          backdropFilter: 'blur(32px) saturate(190%)',
          WebkitBackdropFilter: 'blur(32px) saturate(190%)',
          border: '1px solid rgba(255, 107, 0, 0.35)',
          boxShadow: isDark
            ? '0 24px 60px rgba(0, 0, 0, 0.7), 0 0 25px rgba(255, 107, 0, 0.25)'
            : '0 24px 60px rgba(0, 20, 60, 0.22), 0 0 25px rgba(255, 107, 0, 0.15)',
          padding: '18px 20px 16px',
          color: isDark ? '#ffffff' : '#0f172a',
          zIndex: 9010,
          animation: 'fadeInScale 0.22s cubic-bezier(0.16, 1, 0.3, 1)',
          userSelect: 'none',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 3,
            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
            borderTopLeftRadius: 18,
            borderTopRightRadius: 18,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${((currentStepIndex + 1) / TUTORIAL_STEPS.length) * 100}%`,
              background: 'linear-gradient(90deg, #FF6B00, #FFA149)',
              transition: 'width 0.25s ease',
            }}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <span
            style={{
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              color: '#FF6B00',
              backgroundColor: isDark ? 'rgba(255, 107, 0, 0.16)' : 'rgba(255, 107, 0, 0.1)',
              padding: '4px 10px',
              borderRadius: 6,
            }}
          >
            {currentStep.badge}
          </span>

          <button
            type="button"
            onClick={onClose}
            title="Fermer"
            style={{
              width: 24,
              height: 24,
              borderRadius: '50%',
              border: 'none',
              backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.05)',
              color: isDark ? 'rgba(255, 255, 255, 0.65)' : '#64748b',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            ×
          </button>
        </div>

        <p style={{ margin: '0 0 16px 0', fontSize: 13.5, lineHeight: 1.6, color: isDark ? '#f1f5f9' : '#1e293b', fontWeight: 500 }}>
          {currentStep.description}
        </p>

        {currentStep.actionLabel && (
          <div style={{ marginBottom: 14 }}>
            <button
              type="button"
              onClick={() => {
                if (currentStep.id === 'apps_store') onOpenAppStore?.();
                else if (currentStep.id === 'ai_assistant') {
                  onOpenAi?.();
                  onClose();
                }
              }}
              style={{
                width: '100%',
                padding: '8px 14px',
                borderRadius: 9,
                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.04)',
                border: isDark ? '1px solid rgba(255, 255, 255, 0.12)' : '1px solid rgba(0, 0, 0, 0.1)',
                color: '#FF6B00',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {currentStep.actionLabel}
            </button>
          </div>
        )}

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingTop: 10,
            borderTop: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid rgba(0, 0, 0, 0.06)',
          }}
        >
          <button
            type="button"
            onClick={onClose}
            style={{
              padding: '6px 10px',
              border: 'none',
              backgroundColor: 'transparent',
              color: isDark ? 'rgba(255, 255, 255, 0.5)' : '#64748b',
              fontSize: 12,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Passer
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {TUTORIAL_STEPS.map((s, idx) => (
              <div
                key={s.id}
                onClick={() => setCurrentStepIndex(idx)}
                style={{
                  width: idx === currentStepIndex ? 18 : 6,
                  height: 6,
                  borderRadius: 3,
                  backgroundColor: idx === currentStepIndex ? '#FF6B00' : isDark ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.15)',
                  cursor: 'pointer',
                  transition: 'width 0.2s ease',
                }}
              />
            ))}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {currentStepIndex > 0 && (
              <button
                type="button"
                onClick={() => setCurrentStepIndex((prev) => prev - 1)}
                style={{
                  padding: '7px 12px',
                  borderRadius: 8,
                  border: isDark ? '1px solid rgba(255, 255, 255, 0.14)' : '1px solid rgba(0, 0, 0, 0.1)',
                  backgroundColor: 'transparent',
                  color: isDark ? '#ffffff' : '#0f172a',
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
              onClick={() => (isLastStep ? onClose() : setCurrentStepIndex((prev) => prev + 1))}
              style={{
                padding: '7px 14px',
                borderRadius: 8,
                border: 'none',
                background: 'linear-gradient(135deg, #FF6B00 0%, #EA580C 100%)',
                color: '#ffffff',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 2px 8px rgba(255, 107, 0, 0.35)',
              }}
            >
              {isLastStep ? 'Terminer' : 'Suivant'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
