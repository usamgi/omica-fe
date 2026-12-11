import { useQuery } from '@tanstack/react-query';

import { noticesQueries } from './queries';

/** 공지 목록을 읽습니다. */
export function useNotices() {
  return useQuery(noticesQueries.list());
}
