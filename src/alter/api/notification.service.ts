import { IS_BACKEND_CONNECTED } from '../config/env';
import { DEFAULT_NOTIFICATIONS } from '../mocks/workspace.mock';
import type { NotificationItem } from '../types';
import { apiRequest } from './client';
import { API_ENDPOINTS } from './endpoints';

/**
 * Service des Notifications tenant-scopées.
 */
export const notificationService = {
  /** GET /notifications (X-Alter-Workspace) → NotificationItem[] */
  async list(workspaceId?: string): Promise<NotificationItem[]> {
    if (IS_BACKEND_CONNECTED && workspaceId) {
      return apiRequest<NotificationItem[]>(API_ENDPOINTS.NOTIFICATIONS.LIST, { workspaceId });
    }
    return DEFAULT_NOTIFICATIONS;
  },

  /** PATCH /notifications/:id/read → 200 / 204 */
  async markRead(notificationId: string, workspaceId?: string): Promise<void> {
    if (IS_BACKEND_CONNECTED) {
      await apiRequest<void>(API_ENDPOINTS.NOTIFICATIONS.MARK_READ(notificationId), {
        method: 'PATCH',
        workspaceId,
      });
    }
  },

  /** POST /notifications/read-all → 200 / 204 */
  async markAllRead(workspaceId?: string): Promise<void> {
    if (IS_BACKEND_CONNECTED) {
      await apiRequest<void>(API_ENDPOINTS.NOTIFICATIONS.MARK_ALL_READ, {
        method: 'POST',
        workspaceId,
      });
    }
  },
};
