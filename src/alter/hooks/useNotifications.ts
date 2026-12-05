import { useCallback, useEffect, useState } from 'react';
import { notificationService } from '../api/notification.service';
import { DEFAULT_NOTIFICATIONS } from '../mocks/workspace.mock';
import type { NotificationItem } from '../types';

export function useNotifications(workspaceId: string) {
  const [notifications, setNotifications] = useState<NotificationItem[]>(DEFAULT_NOTIFICATIONS);

  useEffect(() => {
    let active = true;
    notificationService
      .list(workspaceId)
      .then((list) => {
        if (active) setNotifications(list);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [workspaceId]);

  const markAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    notificationService.markAllRead(workspaceId).catch(() => {});
  }, [workspaceId]);

  const markRead = useCallback(
    (id: string) => {
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
      notificationService.markRead(id, workspaceId).catch(() => {});
    },
    [workspaceId]
  );

  return { notifications, markAllRead, markRead };
}
