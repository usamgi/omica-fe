import { queryOptions } from '@tanstack/react-query';

import { PHOTO_URL_CACHE } from '@/services/photo-url-cache';

import {
  servGetMyInfo,
  servGetNotificationSettings,
  servGetPhotoCalendar,
  servGetSocialAccounts,
} from './member-services';
import { toSocialAccounts } from './social-account-mapper';

/** 회원 도메인의 쿼리 */
export const membersQueries = {
  /** 내 정보. 프로필 사진이 서명 URL이라 사진 쿼리와 같은 간격으로 다시 받습니다. */
  me: () =>
    queryOptions({
      queryKey: ['members', 'me'] as const,
      queryFn: ({ signal }) => servGetMyInfo(signal),
      ...PHOTO_URL_CACHE,
    }),
  /** 내 사진 달력의 한 달. 날짜 칸의 대표 사진이 서명 URL입니다. */
  photoCalendar: (year: number, month: number) =>
    queryOptions({
      queryKey: ['members', 'me', 'photo-calendar', year, month] as const,
      queryFn: ({ signal }) => servGetPhotoCalendar(year, month, signal),
      ...PHOTO_URL_CACHE,
    }),
  /** 내 계정에 연결된 소셜 계정 */
  socialAccounts: () =>
    queryOptions({
      queryKey: ['members', 'me', 'social-accounts'] as const,
      queryFn: async ({ signal }) => toSocialAccounts(await servGetSocialAccounts(signal)),
    }),
  /** 내 알림 설정 */
  notificationSettings: () =>
    queryOptions({
      queryKey: ['members', 'me', 'settings'] as const,
      queryFn: ({ signal }) => servGetNotificationSettings(signal),
    }),
};
