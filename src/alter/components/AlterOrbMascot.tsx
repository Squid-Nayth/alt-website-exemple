import React, { useEffect, useRef, useState } from 'react';
import { ALTER_ASSETS } from '../assets/assetRegistry';

export interface AlterOrbMascotProps {
  size?: number;
  mood?: 'idle' | 'happy' | 'talking' | 'thinking' | 'wink';
  interactive?: boolean;
  onClick?: () => void;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Mascotte IA Officielle ALTER - Orbe 3D Translucide Orangé
 */
export const AlterOrbMascot: React.FC<AlterOrbMascotProps> = React.memo(
  ({ size = 56, mood = 'idle', interactive = true, onClick, className = '', style = {} }) => {
    const [isBlinking, setIsBlinking] = useState(false);
    const [isJumping, setIsJumping] = useState(false);
    const [isHovered, setIsHovered] = useState(false);
    const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });
    const timersRef = useRef<Array<ReturnType<typeof setTimeout>>>([]);

    useEffect(() => {
      let isCancelled = false;

      const addTimer = (fn: () => void, ms: number) => {
        const id = setTimeout(fn, ms);
        timersRef.current.push(id);
        return id;
      };

      const scheduleNextBlink = () => {
        const delay = Math.random() * 2000 + 2800;
        addTimer(() => {
          if (isCancelled) return;
          setIsBlinking(true);

          addTimer(() => {
            if (isCancelled) return;
            setIsBlinking(false);

            if (Math.random() < 0.3) {
              addTimer(() => {
                if (isCancelled) return;
                setIsBlinking(true);
                addTimer(() => {
                  if (isCancelled) return;
                  setIsBlinking(false);
                  scheduleNextBlink();
                }, 120);
              }, 110);
            } else {
              scheduleNextBlink();
            }
          }, 140);
        }, delay);
      };

      scheduleNextBlink();

      return () => {
        isCancelled = true;
        timersRef.current.forEach(clearTimeout);
        timersRef.current = [];
      };
    }, []);

    useEffect(() => {
      if (mood !== 'idle') {
        setEyeOffset({ x: 0, y: 0 });
        return;
      }

      const glanceInterval = setInterval(() => {
        const rand = Math.random();
        if (rand < 0.45) setEyeOffset({ x: 0, y: 0 });
        else if (rand < 0.7) setEyeOffset({ x: -1.2, y: 0.1 });
        else if (rand < 0.9) setEyeOffset({ x: 1.2, y: -0.1 });
        else setEyeOffset({ x: 0, y: -1.0 });
      }, 4500);

      return () => clearInterval(glanceInterval);
    }, [mood]);

    const handleClick = (e: React.MouseEvent) => {
      if (!interactive) return;
      e.stopPropagation();
      setIsJumping(true);
      setTimeout(() => setIsJumping(false), 520);
      onClick?.();
    };

    const height = Math.round(size * (160 / 150));
    const showHappyEyes = isJumping || mood === 'happy';
    const showWink = mood === 'wink';

    return (
      <div
        onClick={handleClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={className}
        style={{
          width: size,
          height,
          position: 'relative',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: interactive ? 'pointer' : 'default',
          userSelect: 'none',
          transform: isJumping
            ? 'translateY(-10px) scale(1.08)'
            : isHovered
              ? 'translateY(-3px) scale(1.04)'
              : 'none',
          transition: isJumping
            ? 'transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1)'
            : 'transform 0.22s cubic-bezier(0.16, 1, 0.3, 1)',
          filter: isHovered
            ? 'drop-shadow(0 2px 4px rgba(217, 72, 0, 0.35)) drop-shadow(0 8px 20px rgba(255, 107, 0, 0.42))'
            : 'drop-shadow(0 1.5px 3px rgba(217, 72, 0, 0.25)) drop-shadow(0 5px 14px rgba(255, 107, 0, 0.26))',
          ...style,
        }}
        title={interactive ? 'Assistant IA ALTER' : undefined}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            position: 'relative',
            animation:
              mood === 'talking'
                ? 'alter-orb-talk 0.26s ease-in-out infinite alternate'
                : 'alter-orb-float 3.4s ease-in-out infinite',
          }}
        >
          <img
            src={ALTER_ASSETS.orbMascot}
            alt="ALTER AI Mascot"
            width={size}
            height={height}
            decoding="async"
            loading="eager"
            draggable={false}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              display: 'block',
              pointerEvents: 'none',
            }}
          />

          <svg
            viewBox="0 0 150 160"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              pointerEvents: 'none',
              overflow: 'visible',
            }}
          >
            <defs>
              <filter id="alter-mascot-eye-glow" x="-40%" y="-40%" width="180%" height="180%">
                <feDropShadow dx="0" dy="0" stdDeviation="1" floodColor="#FFFFFF" floodOpacity="0.9" />
                <feDropShadow dx="0" dy="1" stdDeviation="2.5" floodColor="rgba(255, 160, 50, 0.45)" />
              </filter>
              <linearGradient id="alter-mascot-rim-stroke" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="rgba(255, 255, 255, 0.75)" />
                <stop offset="45%" stopColor="rgba(255, 107, 0, 0.4)" />
                <stop offset="85%" stopColor="rgba(217, 72, 0, 0.65)" />
                <stop offset="100%" stopColor="rgba(255, 180, 50, 0.55)" />
              </linearGradient>
            </defs>

            <circle
              cx="75"
              cy="72"
              r="55.5"
              fill="none"
              stroke="url(#alter-mascot-rim-stroke)"
              strokeWidth="1.4"
              style={{ pointerEvents: 'none' }}
            />

            <g
              style={{
                transform: `translate(${eyeOffset.x}px, ${eyeOffset.y}px)`,
                transition: 'transform 0.28s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              {showHappyEyes ? (
                <g
                  stroke="#FFFFFF"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  fill="none"
                  filter="url(#alter-mascot-eye-glow)"
                >
                  <path d="M 46 64 Q 50 57 54 64" />
                  <path d="M 76 64 Q 80 57 84 64" />
                </g>
              ) : (
                <g filter="url(#alter-mascot-eye-glow)">
                  <rect
                    x="46"
                    y={isBlinking || showWink ? 61 : 53}
                    width="8"
                    height={isBlinking || showWink ? 2.5 : 19}
                    rx="4"
                    ry="4"
                    fill="#FFFFFF"
                    style={{
                      transformOrigin: '50px 62.5px',
                      transition: 'height 0.08s ease-in-out, y 0.08s ease-in-out',
                    }}
                  />
                  <rect
                    x="76"
                    y={isBlinking ? 61 : 53}
                    width="8"
                    height={isBlinking ? 2.5 : 19}
                    rx="4"
                    ry="4"
                    fill="#FFFFFF"
                    style={{
                      transformOrigin: '80px 62.5px',
                      transition: 'height 0.08s ease-in-out, y 0.08s ease-in-out',
                    }}
                  />
                </g>
              )}
            </g>
          </svg>
        </div>
      </div>
    );
  }
);
