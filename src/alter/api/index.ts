// ── Point d'entrée unifié de la couche API ALTER ───────────────────────────
export { AlterApiError, apiRequest, getAuthToken, registerUnauthorizedHandler, setAuthToken } from './client';
export { API_ENDPOINTS } from './endpoints';
export { authService } from './auth.service';
export { workspaceService } from './workspace.service';
export { appsService } from './apps.service';
export { notificationService } from './notification.service';
export { crmService } from './crm.service';
export { aiService } from './ai.service';
