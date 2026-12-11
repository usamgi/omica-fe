import { queryOptions } from '@tanstack/react-query';

import { PHOTO_URL_CACHE } from '@/services/photo-url-cache';

import { servGetMyInfo } from './member-services';

/** 회원 도메인의 쿼리 */
export const membersQueries = {
  /** 내 정보. 프로필 사진이 서명 URL이라 사진 쿼리와 같은 간격으로 다시 받습니다. */
  me: () =>
    queryOptions({
      queryKey: ['members', 'me'] as const,
      queryFn: ({ signal }) => servGetMyInfo(signal),
      ...PHOTO_URL_CACHE,
    }),
};
