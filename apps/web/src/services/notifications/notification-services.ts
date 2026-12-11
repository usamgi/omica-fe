import { apiFetch } from '@/shared/api/api-fetch';

import type { UnreadCountResponse } from './notification-types';

/** 읽지 않은 알림이 있는지 읽습니다. */
export function servFetchUnreadCount(signal?: AbortSignal) {
  return apiFetch<UnreadCountResponse>('/api/v1/notifications/unread-count', { signal });
}
