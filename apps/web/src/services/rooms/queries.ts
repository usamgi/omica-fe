import { queryOptions } from '@tanstack/react-query';

import { PHOTO_URL_CACHE } from '@/services/photo-url-cache';

import {
  servFetchMyRooms,
  servFetchRoomDetail,
  servFetchRoomInvite,
  servFetchRoomMembers,
  servFetchRoomMissions,
} from './rooms-services';

/** 오늘 올린 인원이 언제든 바뀌어 화면에 다시 들어오면 새로 읽습니다. */
const ROOMS_STALE_TIME_MS = 30_000;

/** 그룹 이름과 내 닉네임은 그룹 설정에서만 바뀌어 자주 읽지 않습니다. */
const ROOM_DETAIL_STALE_TIME_MS = 5 * 60_000;

/** 그룹 도메인의 쿼리 */
export const roomsQueries = {
  list: () =>
    queryOptions({
      queryKey: ['rooms', 'list'] as const,
      queryFn: ({ signal }) => servFetchMyRooms(signal),
      staleTime: ROOMS_STALE_TIME_MS,
      ...PHOTO_URL_CACHE,
    }),
  detail: (roomId: string) =>
    queryOptions({
      queryKey: ['rooms', 'detail', roomId] as const,
      queryFn: ({ signal }) => servFetchRoomDetail(roomId, signal),
      staleTime: ROOM_DETAIL_STALE_TIME_MS,
    }),
  missions: (roomId: string) =>
    queryOptions({
      queryKey: ['rooms', 'missions', roomId] as const,
      queryFn: ({ signal }) => servFetchRoomMissions(roomId, signal),
      staleTime: ROOMS_STALE_TIME_MS,
    }),
  members: (roomId: string) =>
    queryOptions({
      queryKey: ['rooms', 'members', roomId] as const,
      queryFn: ({ signal }) => servFetchRoomMembers(roomId, signal),
      staleTime: ROOMS_STALE_TIME_MS,
      ...PHOTO_URL_CACHE,
    }),
  invite: (roomId: string) =>
    queryOptions({
      queryKey: ['rooms', 'invite', roomId] as const,
      queryFn: ({ signal }) => servFetchRoomInvite(roomId, signal),
      staleTime: ROOM_DETAIL_STALE_TIME_MS,
    }),
};
