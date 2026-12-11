import { useQuery } from '@tanstack/react-query';

import type { NoticeUnreadResponse } from './notice-types';
import { noticesQueries } from './queries';

function selectHasUnread(response: NoticeUnreadResponse) {
  return response.hasUnread;
}

/** 프로필 "공지사항" 메뉴에 빨간 점을 붙일지. 읽는 중이거나 실패하면 `false`라 프로필을 막지 않습니다. */
export function useHasUnreadNotice() {
  const { data } = useQuery({ ...noticesQueries.unread(), select: selectHasUnread });

  return data ?? false;
}
