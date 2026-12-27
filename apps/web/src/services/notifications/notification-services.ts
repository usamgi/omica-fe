import type { PushDeviceType } from '@mission/shared';

import { apiFetch } from '@/shared/api/api-fetch';

import type {
  NotificationPageResponse,
  ReadAllResponse,
  UnreadCountResponse,
} from './notification-types';

/** 읽지 않은 알림이 있는지 읽습니다. */
export function servFetchUnreadCount(signal?: AbortSignal) {
  return apiFetch<UnreadCountResponse>('/api/v1/notifications/unread-count', { signal });
}

/**
 * @description 내 알림을 최근 것부터 읽습니다.
 *
 * @remarks 서버는 최근 30일만 보관하고, 차단한 친구의 알림은 빼고 줍니다.
 * @public
 */
export function servFetchNotifications(size: number, signal?: AbortSignal) {
  return apiFetch<NotificationPageResponse>(`/api/v1/notifications?page=0&size=${size}`, {
    signal,
  });
}

/**
 * @description 내 알림을 모두 읽음으로 바꿉니다. 알림 화면에 들어오면 부릅니다.
 * @public
 */
export function servReadAllNotifications() {
  return apiFetch<ReadAllResponse>('/api/v1/notifications/read-all', { method: 'PATCH' });
}

/**
 * @description 이 기기의 푸시 토큰을 내 계정에 등록합니다.
 *
 * @remarks 같은 토큰을 다시 보내도 되고, 다른 계정에 있던 토큰이면 서버가 내 계정으로 옮깁니다. 지우기는 앱이 로그아웃 요청에 토큰을 실어 합니다.
 * @public
 */
export function servRegisterPushDevice(fcmToken: string, deviceType: PushDeviceType) {
  return apiFetch<void>('/api/v1/notifications/devices', {
    method: 'POST',
    body: { fcmToken, deviceType },
  });
}
