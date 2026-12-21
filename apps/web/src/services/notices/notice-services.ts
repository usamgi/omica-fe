import { apiFetch } from '@/shared/api/api-fetch';

import type { NoticeDetail, NoticeSummary, NoticeUnreadResponse } from './notice-types';

/** 공지 목록을 읽습니다. 최근 공지가 맨 앞입니다. */
export function servFetchNotices(signal?: AbortSignal) {
  return apiFetch<NoticeSummary[]>('/api/v1/notices', { signal });
}

/**
 * @description 공지 하나를 읽습니다.
 *
 * @throws {ApiError} 없는 공지면 404
 */
export function servFetchNotice(noticeId: number, signal?: AbortSignal) {
  return apiFetch<NoticeDetail>(`/api/v1/notices/${noticeId}`, { signal });
}

/** 마지막으로 공지 목록을 본 뒤 올라온 공지가 있는지 읽습니다. */
export function servFetchNoticeUnread(signal?: AbortSignal) {
  return apiFetch<NoticeUnreadResponse>('/api/v1/notices/unread', { signal });
}

/** 공지를 모두 본 것으로 알립니다. 이후 새 공지가 올라오면 다시 안 읽음이 됩니다. */
export function servReadAllNotices() {
  return apiFetch<void>('/api/v1/notices/read-all', { method: 'PATCH' });
}
