import { queryOptions } from '@tanstack/react-query';

import { PHOTO_URL_CACHE } from '@/services/photo-url-cache';

import { servGetBlockedMembers } from './block-services';

/** 차단 도메인의 쿼리 */
export const blocksQueries = {
  /** 내가 차단한 사람. 프로필 사진이 서명 URL입니다. */
  list: () =>
    queryOptions({
      queryKey: ['blocks', 'list'] as const,
      queryFn: ({ signal }) => servGetBlockedMembers(signal),
      ...PHOTO_URL_CACHE,
    }),
};
