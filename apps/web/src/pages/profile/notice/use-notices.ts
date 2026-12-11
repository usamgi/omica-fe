import { useEffect } from 'react';

import { findMockNotice, MOCK_HAS_NEW_NOTICE, MOCK_NOTICES } from './mock/notices';
import { useNoticeSeenStore } from './notice-seen-store';

/**
 * @description 공지 목록을 돌려줍니다.
 *
 * @remarks API가 붙으면 `GET /api/v1/notices` 조회로 바꿉니다.
 */
export function useNotices() {
  return MOCK_NOTICES;
}

/**
 * @description 주소의 공지 번호로 공지 상세를 돌려줍니다. 없는 번호면 `undefined`입니다.
 *
 * @remarks API가 붙으면 `GET /api/v1/notices/{noticeId}` 조회로 바꿉니다.
 */
export function useNotice(noticeId: string | undefined) {
  return findMockNotice(noticeId);
}

/**
 * @description 프로필 "공지사항" 메뉴에 빨간 점을 붙일지 돌려줍니다. 안 본 새 공지가 있으면 `true`입니다.
 *
 * @remarks API가 붙으면 `GET /api/v1/notices/unread`의 `hasUnread`로 바꿉니다.
 */
export function useHasUnreadNotice() {
  const hasSeenNewNotice = useNoticeSeenStore((state) => state.hasSeenNewNotice);
  return MOCK_HAS_NEW_NOTICE && !hasSeenNewNotice;
}

/**
 * @description 공지 목록을 열면 새 공지를 본 것으로 기록합니다. 프로필로 돌아가면 빨간 점이 없습니다.
 *
 * @remarks API가 붙으면 서버에 읽음을 알리는 방식으로 바꿉니다.
 */
export function useMarkNoticesSeen() {
  const markSeen = useNoticeSeenStore((state) => state.markSeen);

  useEffect(() => {
    markSeen();
  }, [markSeen]);
}
