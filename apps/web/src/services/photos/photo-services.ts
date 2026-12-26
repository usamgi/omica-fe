import { apiFetch } from '@/shared/api/api-fetch';

import type {
  CommentListResponse,
  CommentResponse,
  MyPhotoPageResponse,
  PhotoCreateRequest,
  PhotoCreateResponse,
  PhotoDetailResponse,
  PhotoRoomResponse,
  ReactionCreateRequest,
  ReactionMoveRequest,
  ReactionResponse,
  RoomPhotoPageResponse,
  UploadUrlRequest,
  UploadUrlResponse,
} from './photo-types';

/** 한 사진의 댓글을 한 번에 읽는 개수. 서버가 받는 가장 큰 값입니다. */
const COMMENT_PAGE_SIZE = 100;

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
 * 고른 방 중 하나라도 오늘 이미 보낸 곳이면 모두 실패합니다. 그 방에서 사진을 지우면 다시 보낼 수 있습니다.
 * @throws {ApiError} 이미 보낸 방이 있으면 `PHOTO_ALREADY_SENT`, 자정이 지났으면 `MISSION_NOT_TODAY`, 그 사이 방을 나갔으면 `NOT_ROOM_MEMBER`
 * @public
 */
export function servCreatePhoto(body: PhotoCreateRequest) {
  return apiFetch<PhotoCreateResponse>('/api/v1/photos', { method: 'POST', body });
}

/**
 * @description 그룹의 그날 사진을 올린 시각 최신순으로 읽습니다.
 *
 * @remarks
 * 내가 그날 이 그룹에 안 올렸으면 남의 사진은 잠겨(`isOpen: false`) 원본과 캡션 없이 옵니다.
 * @throws {ApiError} 그룹 멤버가 아니면 `NOT_ROOM_MEMBER`, 들어오기 전 날짜면 `BEFORE_JOINED`
 * @public
 */
export function servFetchRoomPhotos(roomId: string, date: string, signal?: AbortSignal) {
  return apiFetch<RoomPhotoPageResponse>(`/api/v1/rooms/${encodeURIComponent(roomId)}/photos`, {
    query: { date },
    signal,
  });
}

/**
 * @description 그룹 기준 사진 하나의 상세(붙은 이모티콘)를 읽습니다.
 * @throws {ApiError} 지운 사진이면 `PHOTO_DELETED`
 * @public
 */
export function servFetchPhotoDetail(roomId: string, photoId: string, signal?: AbortSignal) {
  return apiFetch<PhotoDetailResponse>(
    `/api/v1/rooms/${encodeURIComponent(roomId)}/photos/${encodeURIComponent(photoId)}`,
    { signal },
  );
}

/**
 * @description 사진이 올라간 그룹 중 내가 멤버인 그룹을 읽습니다. 내가 공유한 그룹이 먼저입니다.
 * @throws {ApiError} 볼 수 있는 그룹이 없으면 `RESOURCE_NOT_FOUND`, 지운 사진이면 `PHOTO_DELETED`
 * @public
 */
export function servFetchPhotoRooms(photoId: string, signal?: AbortSignal) {
  return apiFetch<PhotoRoomResponse[]>(`/api/v1/photos/${encodeURIComponent(photoId)}/rooms`, {
    signal,
  });
}

/**
 * @description 이미 올린 오늘 내 사진을 다른 그룹에도 올립니다. 이미 올린 그룹을 다시 보내면 아무 일도 없습니다.
 * @throws {ApiError} 그 그룹에 오늘 다른 사진을 보냈으면 `PHOTO_ALREADY_SENT`, 자정이 지났으면 `MISSION_NOT_TODAY`, 그 사이 그룹을 나갔으면 `NOT_ROOM_MEMBER`
 * @public
 */
export function servSharePhoto(photoId: string, roomIds: string[]) {
  return apiFetch<void>(`/api/v1/photos/${encodeURIComponent(photoId)}/rooms`, {
    method: 'POST',
    body: { roomIds },
  });
}

/** 사진 하나의 댓글 주소 */
function commentsPath(roomId: string, photoId: string) {
  return `/api/v1/rooms/${encodeURIComponent(roomId)}/photos/${encodeURIComponent(photoId)}/comments`;
}

/**
 * @description 사진 하나의 댓글을 오래된 순으로 읽습니다.
 *
 * @remarks
 * 잠긴 사진에는 부르지 않습니다. 서버가 열린 사진만 댓글을 보여 줍니다. `beforeId`를 주면 그 댓글보다 오래된 쪽을 읽습니다.
 * @param beforeId 이 번호보다 오래된 댓글만. 없으면 최신 쪽입니다.
 * @public
 */
export function servFetchPhotoComments(
  roomId: string,
  photoId: string,
  signal?: AbortSignal,
  beforeId?: number,
) {
  return apiFetch<CommentListResponse>(commentsPath(roomId, photoId), {
    query: { size: COMMENT_PAGE_SIZE, beforeId },
    signal,
  });
}

/**
 * @description 사진에 댓글을 남깁니다.
 * @throws {ApiError} 500자를 넘거나 잠긴 사진이면 서버가 거절합니다.
 * @public
 */
export function servCreateComment(roomId: string, photoId: string, content: string) {
  return apiFetch<CommentResponse>(commentsPath(roomId, photoId), {
    method: 'POST',
    body: { content },
  });
}

/**
 * @description 내가 남긴 댓글을 지웁니다.
 * @public
 */
export function servDeleteComment(commentId: number) {
  return apiFetch<void>(`/api/v1/comments/${commentId}`, { method: 'DELETE' });
}

/** 하루에 올린 내 사진을 한 번에 받으려고 서버가 허용하는 가장 큰 쪽 크기를 씁니다. */
const MY_DAY_PHOTOS_PAGE_SIZE = 100;

/**
 * @description 그날 올린 내 사진을 올린 순서대로 읽습니다.
 *
 * @param date `YYYY-MM-DD`
 * @public
 */
export function servFetchMyDayPhotos(date: string, signal?: AbortSignal) {
  return apiFetch<MyPhotoPageResponse>('/api/v1/photos', {
    query: { date, size: MY_DAY_PHOTOS_PAGE_SIZE },
    signal,
  });
}

/** 사진 하나의 이모티콘 주소 */
function reactionsPath(roomId: string, photoId: string) {
  return `/api/v1/rooms/${encodeURIComponent(roomId)}/photos/${encodeURIComponent(photoId)}/reactions`;
}

/**
 * @description 사진에 이모티콘을 붙입니다.
 * @throws {ApiError} 내 이모티콘이 이미 5개거나 잠긴 사진이면 서버가 거절합니다.
 * @public
 */
export function servCreateReaction(roomId: string, photoId: string, body: ReactionCreateRequest) {
  return apiFetch<ReactionResponse>(reactionsPath(roomId, photoId), { method: 'POST', body });
}

/**
 * @description 내가 붙인 이모티콘을 옮깁니다.
 * @public
 */
export function servMoveReaction(
  roomId: string,
  photoId: string,
  reactionId: number,
  body: ReactionMoveRequest,
) {
  return apiFetch<void>(`${reactionsPath(roomId, photoId)}/${reactionId}`, {
    method: 'PATCH',
    body,
  });
}

/**
 * @description 내 사진을 이 그룹에서만 내립니다. 이 그룹에 붙은 반응과 댓글도 함께 지워지고, 다른 그룹과 내 사진 기록은 그대로입니다.
 * @throws {ApiError} `FORBIDDEN`은 내 사진이 아닐 때, `PHOTO_DELETED`는 이미 지운 사진일 때입니다.
 * @public
 */
export function servDeleteRoomPhoto(roomId: string, photoId: string) {
  return apiFetch<void>(`/api/v1/rooms/${roomId}/photos/${photoId}`, { method: 'DELETE' });
}

/**
 * @description 내가 붙인 이모티콘을 뗍니다.
 * @public
 */
export function servDeleteReaction(roomId: string, photoId: string, reactionId: number) {
  return apiFetch<void>(`${reactionsPath(roomId, photoId)}/${reactionId}`, {
    method: 'DELETE',
  });
}
