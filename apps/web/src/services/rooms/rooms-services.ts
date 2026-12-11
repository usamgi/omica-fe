import { apiFetch } from '@/shared/api/api-fetch';

import type {
  RoomCreateRequest,
  RoomCreateResponse,
  RoomDetailResponse,
  RoomInviteResponse,
  RoomMemberResponse,
  RoomMissionResponse,
  RoomNicknameUpdateRequest,
  RoomSummaryResponse,
  RoomUpdateRequest,
  RoomUpdateResponse,
} from './rooms-types';

/**
 * @description 내가 속한 그룹 목록을 읽습니다.
 *
 * @remarks
 * 서버가 정렬해서 줍니다. 방금 만들거나 들어온 그룹, 즐겨찾기, 많이 공유한 순입니다. 화면은 순서를 바꾸지 않습니다.
 * @public
 */
export function servFetchMyRooms(signal?: AbortSignal) {
  return apiFetch<RoomSummaryResponse[]>('/api/v1/rooms', { signal });
}

/**
 * @description 이름, 대표 이모지, 내 닉네임을 한 번에 보내 그룹을 만듭니다.
 *
 * @remarks 만든 그룹의 초대 코드와 링크, 개설일을 돌려줍니다.
 * @public
 */
export function servCreateRoom(body: RoomCreateRequest) {
  return apiFetch<RoomCreateResponse>('/api/v1/rooms', { method: 'POST', body });
}

/**
 * @description 그룹 하나의 이름, 이모지, 즐겨찾기와 이 그룹에서 쓰는 내 닉네임을 읽습니다.
 * @throws {ApiError} 그룹 멤버가 아니면 `NOT_ROOM_MEMBER`
 * @public
 */
export function servFetchRoomDetail(roomId: string, signal?: AbortSignal) {
  return apiFetch<RoomDetailResponse>(`/api/v1/rooms/${encodeURIComponent(roomId)}`, { signal });
}

/**
 * @description 그룹 상세의 날짜 탭에 쓸 미션 날짜를 읽습니다.
 *
 * @remarks 내가 들어온 날부터 오고, 오늘이 맨 앞입니다.
 * @public
 */
export function servFetchRoomMissions(roomId: string, signal?: AbortSignal) {
  return apiFetch<RoomMissionResponse[]>(`/api/v1/rooms/${encodeURIComponent(roomId)}/missions`, {
    signal,
  });
}

/**
 * @description 그룹 멤버를 읽습니다. 오늘 아직 안 올린 친구 칸에 씁니다.
 * @public
 */
export function servFetchRoomMembers(roomId: string, signal?: AbortSignal) {
  return apiFetch<RoomMemberResponse[]>(`/api/v1/rooms/${encodeURIComponent(roomId)}/members`, {
    signal,
  });
}

/**
 * @description 그룹을 즐겨찾기에 넣거나 뺍니다.
 *
 * @remarks 넣을 때 `PUT`, 뺄 때 `DELETE`이고 둘 다 응답 본문이 없습니다.
 * @public
 */
export function servSetRoomFavorite(roomId: string, isFavorite: boolean) {
  return apiFetch<void>(`/api/v1/rooms/${encodeURIComponent(roomId)}/favorite`, {
    method: isFavorite ? 'PUT' : 'DELETE',
  });
}

/**
 * @description 그룹 이름이나 대표 이모지를 바꿉니다.
 *
 * @remarks 멤버 누구나 바꿀 수 있고, 이름이 바뀌면 서버가 멤버에게 알립니다.
 * @public
 */
export function servUpdateRoom(roomId: string, body: RoomUpdateRequest) {
  return apiFetch<RoomUpdateResponse>(`/api/v1/rooms/${encodeURIComponent(roomId)}`, {
    method: 'PATCH',
    body,
  });
}

/**
 * @description 이 그룹에서 쓰는 내 닉네임을 바꿉니다.
 * @returns 바뀐 그룹 상세
 * @public
 */
export function servUpdateMyRoomNickname(roomId: string, body: RoomNicknameUpdateRequest) {
  return apiFetch<RoomDetailResponse>(`/api/v1/rooms/${encodeURIComponent(roomId)}/members/me`, {
    method: 'PATCH',
    body,
  });
}

/**
 * @description 그룹에서 나갑니다.
 *
 * @remarks 마지막 사람이 나가면 서버가 그룹과 초대 코드를 지웁니다. 응답 본문이 없습니다.
 * @public
 */
export function servLeaveRoom(roomId: string) {
  return apiFetch<void>(`/api/v1/rooms/${encodeURIComponent(roomId)}/members/me`, {
    method: 'DELETE',
  });
}

/**
 * @description 그룹의 지금 초대 코드를 읽습니다.
 * @public
 */
export function servFetchRoomInvite(roomId: string, signal?: AbortSignal) {
  return apiFetch<RoomInviteResponse>(`/api/v1/rooms/${encodeURIComponent(roomId)}/invite`, {
    signal,
  });
}
