import { apiFetch } from '@/shared/api/api-fetch';

import type {
  PhotoCreateRequest,
  PhotoCreateResponse,
  UploadUrlRequest,
  UploadUrlResponse,
} from './photo-types';

/**
 * @description 원본과 썸네일을 올릴 저장소 주소를 받습니다.
 *
 * @remarks
 * 주소는 10분짜리라 보낼 때마다 새로 받습니다. 같은 키로 두 번 등록하면 서버가 거절합니다.
 * @throws {ApiError} 형식이 맞지 않으면 `UNSUPPORTED_MEDIA_TYPE`, 크기를 넘으면 `PAYLOAD_TOO_LARGE`
 * @public
 */
export function servCreateUploadUrl(body: UploadUrlRequest) {
  return apiFetch<UploadUrlResponse>('/api/v1/photos/upload-url', { method: 'POST', body });
}

/**
 * @description 저장소에 올린 사진을 오늘 미션 사진으로 등록하고 고른 방에 올립니다.
 *
 * @remarks
 * 고른 방에 내 오늘 사진이 있으면 이번 사진으로 바뀌고, 옛 사진의 반응과 댓글이 지워집니다.
 * @throws {ApiError} 자정이 지났으면 `MISSION_NOT_TODAY`, 그 사이 방을 나갔으면 `NOT_ROOM_MEMBER`
 * @public
 */
export function servCreatePhoto(body: PhotoCreateRequest) {
  return apiFetch<PhotoCreateResponse>('/api/v1/photos', { method: 'POST', body });
}
