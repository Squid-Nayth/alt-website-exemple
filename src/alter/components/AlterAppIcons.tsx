import React from 'react';
import type { ThemeMode } from '../types';

export interface AlterWiiAppIconProps {
  appId: string;
  iconSrc: string;
  theme?: ThemeMode;
  size?: number;
  isHovered?: boolean;
  isSelected?: boolean;
}

/**
 * Tuile d'application avec bordure biseautée façon Wii U.
 * Les dégradés multicolores et thèmes Clair/Sombre sont pilotés nativement
 * par les variables CSS dans src/styles/app-icons.css pour un rendu instantané.
 */
export const AlterWiiAppIcon: React.FC<AlterWiiAppIconProps> = React.memo(
  ({ appId, iconSrc, size = 84, isHovered = false, isSelected = false }) => {
    const bezelPad = Math.max(3, Math.round(size * 0.07));
    const outerRadius = Math.round(size * 0.27);
    const innerRadius = Math.max(6, outerRadius - bezelPad);
    const glyphSize = Math.round(size * 0.56);
    const dotTile = Math.max(6, Math.round(size * 0.11));

    return (
      <div
        className="alter-wii-icon"
        data-app-theme={appId}
        data-hovered={isHovered ? 'true' : undefined}
        data-selected={isSelected ? 'true' : undefined}
        style={{
          width: size,
          height: size,
          padding: bezelPad,
          borderRadius: outerRadius,
        }}
      >
        <div
          className="alter-wii-icon-face"
          style={{
            borderRadius: innerRadius,
            backgroundSize: `100% 100%, 100% 100%, ${dotTile}px ${dotTile}px`,
          }}
        >
          <div className="alter-wii-icon-sheen" />
          <div
            aria-hidden="true"
            className="alter-wii-icon-glyph"
            style={{
              width: glyphSize,
              height: glyphSize,
              WebkitMaskImage: `url("${iconSrc}")`,
              maskImage: `url("${iconSrc}")`,
            }}
          />
        </div>
      </div>
    );
  }
);
