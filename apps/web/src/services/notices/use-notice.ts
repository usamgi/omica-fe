import { useQuery } from '@tanstack/react-query';

import { noticesQueries } from './queries';

/** 공지 하나를 읽습니다. 번호가 없으면 읽지 않습니다. */
export function useNotice(noticeId: number | undefined) {
  return useQuery({
    ...noticesQueries.detail(noticeId ?? 0),
    enabled: noticeId !== undefined,
  });
}
