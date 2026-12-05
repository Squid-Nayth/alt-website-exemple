import React, { useState } from 'react';
import type { DockItem, ThemeMode } from '../../types';

export interface DesktopFooterDockProps {
  theme: ThemeMode;
  activeItem?: string | null;
  items: DockItem[];
  onUnpinItem?: (itemId: string) => void;
  onReorderItems?: (dragIndex: number, hoverIndex: number) => void;
  onHomeClick: () => void;
  onAppClick: (appId: string) => void;
  onAppsClick: () => void;
  onSettingsClick: () => void;
}

export const DesktopFooterDock: React.FC<DesktopFooterDockProps> = React.memo(
  ({ theme, activeItem, items, onUnpinItem, onReorderItems, onHomeClick, onAppClick, onAppsClick, onSettingsClick }) => {
    const isDark = theme === 'dark';
    const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

    const handleClick = (id: string) => {
      if (id === 'home') onHomeClick();
      else if (id === 'apps') onAppsClick();
      else if (id === 'parametres') onSettingsClick();
      else onAppClick(id);
    };

    return (
      <div
        id="alter-dock-container"
        style={{
          position: 'fixed',
          bottom: 20,
          left: '50%',
          transform: 'translateX(-50%)',
          height: 64,
          padding: '0 20px',
          flexDirection: 'row',
          gap: 14,
          zIndex: 75,
          borderRadius: 9999,
          backgroundColor: isDark ? 'rgba(15, 17, 24, 0.9)' : 'rgba(255, 255, 255, 0.86)',
          backdropFilter: 'blur(36px) saturate(200%)',
          WebkitBackdropFilter: 'blur(36px) saturate(200%)',
          border: isDark ? '1px solid rgba(255, 255, 255, 0.16)' : '1px solid rgba(255, 255, 255, 0.95)',
          boxShadow: isDark
            ? '0 20px 50px rgba(0, 0, 0, 0.5), 0 4px 14px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.22)'
            : '0 20px 45px rgba(0, 20, 60, 0.12), 0 4px 12px rgba(0, 0, 0, 0.04), inset 0 1px 0 rgba(255, 255, 255, 0.95)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          animation: 'fadeInScale 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {items.map((item, index) => {
          const isActive = activeItem === item.id;
          const canUnpin = item.id !== 'home' && item.id !== 'apps' && !!onUnpinItem;

          const iconFilter = isDark
            ? isActive
              ? 'drop-shadow(0 0 12px rgba(255, 255, 255, 0.9)) brightness(1.2)'
              : 'drop-shadow(0 2px 4px rgba(0, 0, 0, 0.4)) brightness(0.85)'
            : isActive
              ? 'drop-shadow(0 4px 8px rgba(0, 0, 0, 0.25)) brightness(0)'
              : 'drop-shadow(0 1px 2px rgba(0, 0, 0, 0.08)) brightness(0.2)';

          return (
            <div
              key={item.id}
              id={`alter-dock-item-${item.id}`}
              data-dock-id={item.id}
              className="alter-dock-item"
              draggable={item.id !== 'home'}
              onDragStart={(e) => {
                e.dataTransfer.setData('text/plain', String(index));
                setDraggedIndex(index);
              }}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const fromIndex = Number(e.dataTransfer.getData('text/plain'));
                if (!isNaN(fromIndex) && fromIndex !== index && onReorderItems) {
                  onReorderItems(fromIndex, index);
                }
                setDraggedIndex(null);
              }}
              onDragEnd={() => setDraggedIndex(null)}
              onClick={() => handleClick(item.id)}
              style={{
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                opacity: draggedIndex === index ? 0.35 : 1,
                transition: 'opacity 0.16s ease',
              }}
            >
              {item.id !== 'home' && (
                <div
                  className="alter-dock-tooltip"
                  style={{
                    position: 'absolute',
                    bottom: 54,
                    left: '50%',
                    padding: '4px 10px',
                    borderRadius: 8,
                    backgroundColor: isDark ? 'rgba(15, 23, 42, 0.95)' : 'rgba(255, 255, 255, 0.95)',
                    border: isDark ? '1px solid rgba(255, 255, 255, 0.18)' : '1px solid rgba(0, 0, 0, 0.1)',
                    boxShadow: isDark ? '0 8px 20px rgba(0, 0, 0, 0.4)' : '0 8px 20px rgba(0, 20, 60, 0.12)',
                    fontSize: 11,
                    fontWeight: 600,
                    color: isDark ? '#ffffff' : '#0f172a',
                    whiteSpace: 'nowrap',
                    zIndex: 90,
                  }}
                >
                  {item.name}
                </div>
              )}

              {canUnpin && (
                <button
                  type="button"
                  className="alter-dock-unpin"
                  title={`Retirer ${item.name} de la barre`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onUnpinItem(item.id);
                  }}
                  style={{
                    position: 'absolute',
                    top: -5,
                    right: -5,
                    width: 16,
                    height: 16,
                    borderRadius: '50%',
                    border: '1.5px solid #ffffff',
                    backgroundColor: isDark ? '#334155' : '#64748b',
                    color: '#ffffff',
                    fontSize: 10,
                    fontWeight: 800,
                    lineHeight: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    padding: 0,
                    zIndex: 95,
                    boxShadow: '0 2px 6px rgba(0, 0, 0, 0.25)',
                  }}
                >
                  ×
                </button>
              )}

              <button
                type="button"
                className="alter-dock-btn"
                title={item.name}
                aria-label={item.name}
                style={{
                  background: 'transparent',
                  border: 'none',
                  padding: '4px 6px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  filter: iconFilter,
                  opacity: isActive ? 1 : 0.74,
                }}
              >
                <img
                  src={item.iconSrc}
                  alt={item.name}
                  width={36}
                  height={36}
                  decoding="sync"
                  loading="eager"
                  style={{ width: 36, height: 36, objectFit: 'contain', display: 'block' }}
                  draggable={false}
                />
              </button>

              {isActive && (
                <span
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    bottom: -3,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: 4.5,
                    height: 4.5,
                    borderRadius: '50%',
                    backgroundColor: '#FF6B00',
                    boxShadow: isDark
                      ? '0 0 8px #FFA048, 0 0 2px #FF6B00'
                      : '0 0 6px rgba(255, 107, 0, 0.8), 0 0 2px #FF6B00',
                    pointerEvents: 'none',
                  }}
                />
              )}
            </div>
          );
        })}
      </div>
    );
  }
);
