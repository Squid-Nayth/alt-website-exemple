import React from 'react';

const ALTER_LOGO_URL = '/alter-a-logo.png';

export interface AlterLogoAProps {
  size?: number;
  width?: number;
  height?: number;
  glow?: boolean;
  className?: string;
  onClick?: () => void;
  style?: React.CSSProperties;
}

/**
 * Logo officiel ALTER : utilise /alter-a-logo.png préchargé dans index.html
 * pour un affichage synchrone sans requête réseau supplémentaire.
 */
export const AlterLogoA: React.FC<AlterLogoAProps> = React.memo(
  ({ size = 28, width, height, glow = true, className = '', onClick, style }) => {
    const finalWidth = width ?? size;
    const finalHeight = height ?? size;

    return (
      <div
        onClick={onClick}
        className={className}
        style={{
          width: finalWidth,
          height: finalHeight,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          userSelect: 'none',
          flexShrink: 0,
          cursor: onClick ? 'pointer' : 'default',
          ...style,
        }}
      >
        <img
          src={ALTER_LOGO_URL}
          alt="ALTER"
          width={finalWidth}
          height={finalHeight}
          decoding="sync"
          loading="eager"
          fetchPriority="high"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            display: 'block',
            filter: glow ? 'drop-shadow(0 2px 10px rgba(255, 107, 0, 0.42))' : undefined,
          }}
          draggable={false}
        />
      </div>
    );
  }
);

export default AlterLogoA;
