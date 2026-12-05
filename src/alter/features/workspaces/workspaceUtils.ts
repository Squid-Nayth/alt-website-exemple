export const WORKSPACE_ACCENT_PALETTE = ['#FF6B00', '#3B82F6', '#10B981', '#8B5CF6', '#EC4899'];

export const getWorkspaceInitials = (name: string): string => {
  const parts = name
    .trim()
    .split(/[\s\-_]+/)
    .filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.trim().slice(0, 2).toUpperCase() || 'WS';
};
