import { apiFetch } from '@/shared/api/api-fetch';

import type { ReportCreateRequest, ReportResponse } from './report-types';

/**
 * @description 사진이나 댓글, 채팅 메시지를 신고합니다. 같은 대상을 다시 신고해도 성공합니다.
 * @throws {ApiError} `NOT_ROOM_MEMBER`는 그 사이 그룹을 나갔을 때, `RESOURCE_NOT_FOUND`는 댓글이 지워졌을 때입니다.
 * @public
 */
export function servCreateReport(body: ReportCreateRequest) {
  return apiFetch<ReportResponse>('/api/v1/reports', { method: 'POST', body });
}
