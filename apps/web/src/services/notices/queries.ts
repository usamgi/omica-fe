import { queryOptions } from '@tanstack/react-query';

import { servFetchNotice, servFetchNoticeUnread, servFetchNotices } from './notice-services';

/** 공지는 운영자만 올려 자주 바뀌지 않습니다. 프로필에 다시 들어올 때마다 읽지 않을 만큼만 둡니다. */
const NOTICE_STALE_TIME_MS = 60_000;

/** 공지 도메인의 쿼리 */
export const noticesQueries = {
  list: () =>
    queryOptions({
      queryKey: ['notices', 'list'] as const,
      queryFn: ({ signal }) => servFetchNotices(signal),
      staleTime: NOTICE_STALE_TIME_MS,
    }),
  detail: (noticeId: number) =>
    queryOptions({
      queryKey: ['notices', 'detail', noticeId] as const,
      queryFn: ({ signal }) => servFetchNotice(noticeId, signal),
      staleTime: NOTICE_STALE_TIME_MS,
    }),
  unread: () =>
    queryOptions({
      queryKey: ['notices', 'unread'] as const,
      queryFn: ({ signal }) => servFetchNoticeUnread(signal),
      staleTime: NOTICE_STALE_TIME_MS,
    }),
};
