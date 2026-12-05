import React from 'react';
import type { NotificationItem } from '../../types';

export interface AlterNotificationCenterProps {
  isDark: boolean;
  isOpen: boolean;
  notifications: NotificationItem[];
  onToggle: () => void;
  onClose: () => void;
  onMarkAllRead: () => void;
  onMarkRead: (id: string) => void;
}

export const AlterNotificationCenter: React.FC<AlterNotificationCenterProps> = React.memo(
  ({ isDark, isOpen, notifications, onToggle, onClose, onMarkAllRead, onMarkRead }) => {
    const unreadCount = notifications.filter((n) => !n.read).length;

    return (
      <div style={{ position: 'relative' }}>
        <button
          type="button"
          onClick={onToggle}
          title="Centre de notifications"
          aria-label="Centre de notifications"
          style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 28,
            height: 28,
            borderRadius: 8,
            backgroundColor: isOpen
              ? isDark
                ? 'rgba(255, 107, 0, 0.22)'
                : 'rgba(255, 107, 0, 0.15)'
              : isDark
                ? 'rgba(255, 255, 255, 0.08)'
                : 'rgba(0, 0, 0, 0.05)',
            border: isOpen
              ? '1px solid #FF6B00'
              : isDark
                ? '1px solid rgba(255, 255, 255, 0.12)'
                : '1px solid rgba(0, 0, 0, 0.08)',
            color: isOpen ? '#FF6B00' : isDark ? 'rgba(255, 255, 255, 0.85)' : '#475569',
            cursor: 'pointer',
          }}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>

          {unreadCount > 0 && (
            <span
              style={{
                position: 'absolute',
                top: -3,
                right: -3,
                minWidth: 14,
                height: 14,
                padding: '0 3px',
                borderRadius: 9999,
                backgroundColor: '#FF6B00',
                color: '#ffffff',
                fontSize: 9,
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 0 6px rgba(255, 107, 0, 0.8)',
              }}
            >
              {unreadCount}
            </span>
          )}
        </button>

        {isOpen && (
          <>
            <div style={{ position: 'fixed', inset: 0, zIndex: 9998 }} onClick={onClose} />
            <div
              style={{
                position: 'absolute',
                top: 36,
                right: 0,
                width: 320,
                backgroundColor: 'var(--alter-glass-strong)',
                backdropFilter: 'blur(36px) saturate(200%)',
                WebkitBackdropFilter: 'blur(36px) saturate(200%)',
                borderRadius: 14,
                border: isDark ? '1px solid rgba(255, 255, 255, 0.12)' : '1px solid rgba(0, 0, 0, 0.1)',
                boxShadow: isDark
                  ? '0 20px 45px rgba(0, 0, 0, 0.6), 0 4px 12px rgba(0, 0, 0, 0.4)'
                  : '0 20px 45px rgba(0, 20, 50, 0.15), 0 4px 12px rgba(0, 0, 0, 0.06)',
                padding: '12px 14px',
                zIndex: 9999,
                animation: 'fadeInScale 0.18s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingBottom: 8,
                  marginBottom: 8,
                  borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid rgba(0, 0, 0, 0.06)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--alter-text-primary)' }}>
                    Notifications
                  </span>
                  {unreadCount > 0 && (
                    <span
                      style={{
                        fontSize: 10,
                        fontWeight: 700,
                        color: '#FF6B00',
                        backgroundColor: isDark ? 'rgba(255, 107, 0, 0.16)' : 'rgba(255, 107, 0, 0.1)',
                        padding: '1px 6px',
                        borderRadius: 9999,
                      }}
                    >
                      {unreadCount}
                    </span>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={onMarkAllRead}
                    style={{
                      fontSize: 11,
                      color: isDark ? 'rgba(255, 255, 255, 0.6)' : '#64748b',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      padding: '2px 4px',
                      borderRadius: 4,
                    }}
                  >
                    Tout marquer comme lu
                  </button>
                )}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 280, overflowY: 'auto' }}>
                {notifications.map((notif) => (
                  <div
                    key={notif.id}
                    onClick={() => onMarkRead(notif.id)}
                    style={{
                      padding: '8px 10px',
                      borderRadius: 8,
                      backgroundColor: notif.read
                        ? 'transparent'
                        : isDark
                          ? 'rgba(255, 107, 0, 0.08)'
                          : 'rgba(255, 107, 0, 0.05)',
                      borderLeft: notif.read ? '2px solid transparent' : '2px solid #FF6B00',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 2 }}>
                      <span style={{ fontSize: 12, fontWeight: notif.read ? 600 : 700, color: 'var(--alter-text-primary)' }}>
                        {notif.title}
                      </span>
                      <span style={{ fontSize: 10, color: isDark ? 'rgba(255, 255, 255, 0.45)' : '#94a3b8' }}>
                        {notif.time}
                      </span>
                    </div>
                    <p style={{ margin: 0, fontSize: 11.5, color: isDark ? 'rgba(255, 255, 255, 0.7)' : '#64748b', lineHeight: 1.4 }}>
                      {notif.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    );
  }
);
