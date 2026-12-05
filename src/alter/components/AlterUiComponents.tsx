import React, { useEffect, useRef, useState } from 'react';
import type { ThemeMode } from '../types';

// ── 1. SYSTÈME DE SKELETON DESIGN (Liquid Glass Shimmer) ────────────────────
export interface LiquidSkeletonProps {
  theme?: ThemeMode;
  width?: string | number;
  height?: string | number;
  borderRadius?: string | number;
  style?: React.CSSProperties;
  className?: string;
  circle?: boolean;
}

export const LiquidSkeleton: React.FC<LiquidSkeletonProps> = ({
  theme = 'light',
  width = '100%',
  height = 16,
  borderRadius = 8,
  circle = false,
  style = {},
  className = '',
}) => {
  const isDark = theme === 'dark';

  return (
    <div
      className={className}
      style={{
        width: circle ? height : width,
        height,
        borderRadius: circle ? '50%' : borderRadius,
        position: 'relative',
        overflow: 'hidden',
        backgroundColor: isDark ? 'rgba(255, 255, 255, 0.04)' : 'rgba(0, 0, 0, 0.05)',
        backgroundImage: isDark
          ? 'linear-gradient(90deg, rgba(255, 255, 255, 0) 0%, rgba(255, 255, 255, 0.08) 50%, rgba(255, 255, 255, 0) 100%)'
          : 'linear-gradient(90deg, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0.07) 50%, rgba(0, 0, 0, 0) 100%)',
        backgroundSize: '200% 100%',
        animation: 'alter-liquid-shimmer 2.2s cubic-bezier(0.4, 0, 0.2, 1) infinite',
        flexShrink: 0,
        ...style,
      }}
    />
  );
};

export const SkeletonAppCard: React.FC<{ theme?: ThemeMode; style?: React.CSSProperties }> = ({
  theme = 'light',
  style = {},
}) => {
  const isDark = theme === 'dark';

  return (
    <div
      style={{
        borderRadius: 20,
        backgroundColor: isDark ? 'rgba(21, 24, 36, 0.94)' : 'rgba(255, 255, 255, 0.96)',
        border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(15, 23, 42, 0.08)',
        boxShadow: isDark ? '0 10px 26px rgba(0, 0, 0, 0.32)' : '0 8px 24px rgba(15, 23, 42, 0.05)',
        display: 'flex',
        flexDirection: 'column',
        padding: '20px',
        gap: 14,
        minHeight: 216,
        boxSizing: 'border-box',
        ...style,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <LiquidSkeleton theme={theme} width={60} height={60} borderRadius={16} />
        <LiquidSkeleton theme={theme} width={74} height={22} borderRadius={999} />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <LiquidSkeleton theme={theme} width="52%" height={18} borderRadius={5} />
          <LiquidSkeleton theme={theme} width="32%" height={12} borderRadius={4} />
        </div>
        <LiquidSkeleton theme={theme} width="92%" height={12} borderRadius={4} />
        <LiquidSkeleton theme={theme} width="68%" height={12} borderRadius={4} />
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginTop: 'auto',
          paddingTop: 12,
          borderTop: isDark ? '1px solid rgba(255, 255, 255, 0.07)' : '1px solid rgba(15, 23, 42, 0.07)',
        }}
      >
        <LiquidSkeleton theme={theme} width={96} height={12} borderRadius={4} />
        <LiquidSkeleton theme={theme} width={68} height={12} borderRadius={4} />
      </div>
    </div>
  );
};

export const SkeletonAppView: React.FC<{ theme?: ThemeMode }> = ({ theme = 'light' }) => {
  const isDark = theme === 'dark';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18, animation: 'fadeIn 0.16s ease' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 14 }}>
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            style={{
              padding: 16,
              borderRadius: 12,
              backgroundColor: isDark ? 'rgba(24, 30, 48, 0.85)' : '#ffffff',
              border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #e2e8f0',
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            <LiquidSkeleton theme={theme} width="65%" height={12} borderRadius={4} />
            <LiquidSkeleton theme={theme} width={64} height={24} borderRadius={6} />
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.05fr) minmax(0, 1fr)', gap: 14 }}>
        <div
          style={{
            borderRadius: 12,
            padding: 18,
            backgroundColor: isDark ? 'rgba(24, 30, 48, 0.85)' : '#ffffff',
            border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #e2e8f0',
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
          }}
        >
          <LiquidSkeleton theme={theme} width={160} height={15} borderRadius={4} />
          {[1, 2, 3, 4].map((row) => (
            <LiquidSkeleton key={row} theme={theme} width="100%" height={28} borderRadius={6} />
          ))}
        </div>
        <div
          style={{
            borderRadius: 12,
            padding: 18,
            backgroundColor: isDark ? 'rgba(24, 30, 48, 0.85)' : '#ffffff',
            border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #e2e8f0',
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
          }}
        >
          <LiquidSkeleton theme={theme} width={160} height={15} borderRadius={4} />
          <LiquidSkeleton theme={theme} width="100%" height={210} borderRadius={8} />
        </div>
      </div>
    </div>
  );
};

// ── 2. ÉTAT BOUTON CTA SÉCURISÉ (Anti-Multi-Clic & Double Soumission) ────────
export interface AlterCtaButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  theme?: ThemeMode;
  variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  loadingText?: string;
  icon?: React.ReactNode;
  debounceMs?: number;
  onAsyncClick?: (e: React.MouseEvent<HTMLButtonElement>) => Promise<void> | void;
}

export const AlterCtaButton: React.FC<AlterCtaButtonProps> = ({
  theme = 'light',
  variant = 'primary',
  size = 'md',
  loading = false,
  loadingText,
  icon,
  children,
  disabled = false,
  debounceMs = 500,
  onClick,
  onAsyncClick,
  style = {},
  ...props
}) => {
  const isDark = theme === 'dark';
  const [internalPending, setInternalPending] = useState(false);
  const lockRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const isBusy = loading || internalPending;
  const isEffectiveDisabled = disabled || isBusy;

  const handleClick = async (e: React.MouseEvent<HTMLButtonElement>) => {
    if (lockRef.current || isEffectiveDisabled) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }

    lockRef.current = true;
    setInternalPending(true);

    try {
      if (onAsyncClick) await onAsyncClick(e);
      else if (onClick) onClick(e);
    } finally {
      timerRef.current = setTimeout(() => {
        lockRef.current = false;
        setInternalPending(false);
      }, debounceMs);
    }
  };

  const sizeStyles = {
    sm: { padding: '5px 11px', fontSize: 11.5, height: 28, borderRadius: 8, gap: 5 },
    md: { padding: '7px 15px', fontSize: 12.5, height: 34, borderRadius: 10, gap: 7 },
    lg: { padding: '10px 20px', fontSize: 13.5, height: 42, borderRadius: 12, gap: 9 },
  }[size];

  const variantStyles = {
    primary: {
      background: isBusy ? '#EA580C' : 'linear-gradient(135deg, #FF6B00 0%, #EA580C 100%)',
      color: '#ffffff',
      border: '1px solid rgba(255, 255, 255, 0.28)',
      boxShadow: isBusy
        ? '0 2px 8px rgba(255, 107, 0, 0.25)'
        : '0 4px 18px rgba(255, 107, 0, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.38)',
    },
    success: {
      backgroundColor: isBusy ? '#059669' : '#10B981',
      color: '#ffffff',
      border: '1px solid rgba(255, 255, 255, 0.25)',
      boxShadow: isBusy
        ? '0 2px 6px rgba(16, 185, 129, 0.2)'
        : '0 4px 14px rgba(16, 185, 129, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.3)',
    },
    danger: {
      backgroundColor: isBusy ? '#DC2626' : '#EF4444',
      color: '#ffffff',
      border: '1px solid rgba(255, 255, 255, 0.25)',
      boxShadow: isBusy
        ? '0 2px 6px rgba(239, 68, 68, 0.2)'
        : '0 4px 14px rgba(239, 68, 68, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.3)',
    },
    secondary: {
      backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.05)',
      color: isDark ? '#ffffff' : '#0f172a',
      border: isDark ? '1px solid rgba(255, 255, 255, 0.12)' : '1px solid rgba(0, 0, 0, 0.08)',
      boxShadow: 'none',
    },
    ghost: {
      backgroundColor: 'transparent',
      color: isDark ? '#ffffff' : '#0f172a',
      border: '1px solid transparent',
      boxShadow: 'none',
    },
  }[variant];

  return (
    <button
      {...props}
      disabled={isEffectiveDisabled}
      onClick={handleClick}
      style={{
        ...sizeStyles,
        ...variantStyles,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 700,
        cursor: isEffectiveDisabled ? 'not-allowed' : 'pointer',
        pointerEvents: isEffectiveDisabled ? 'none' : 'auto',
        userSelect: 'none',
        position: 'relative',
        transition: 'transform 0.16s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.16s ease',
        opacity: isEffectiveDisabled && !isBusy ? 0.55 : 1,
        transform: isBusy ? 'scale(0.98)' : 'scale(1)',
        ...style,
      }}
      onMouseEnter={(e) => {
        if (!isEffectiveDisabled) e.currentTarget.style.transform = 'translateY(-1.5px)';
      }}
      onMouseLeave={(e) => {
        if (!isEffectiveDisabled) e.currentTarget.style.transform = 'translateY(0)';
      }}
    >
      {isBusy ? (
        <>
          <svg
            viewBox="0 0 24 24"
            width="13"
            height="13"
            stroke="currentColor"
            fill="none"
            strokeWidth="3"
            strokeLinecap="round"
            style={{ animation: 'alter-cta-spin 0.75s linear infinite', display: 'block' }}
          >
            <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
            <path d="M12 2a10 10 0 0 1 10 10" />
          </svg>
          <span>{loadingText || children}</span>
        </>
      ) : (
        <>
          {icon && <span style={{ display: 'flex', alignItems: 'center' }}>{icon}</span>}
          <span>{children}</span>
        </>
      )}
    </button>
  );
};
