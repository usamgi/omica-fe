import { queryOptions } from '@tanstack/react-query';

import { PHOTO_URL_CACHE } from '@/services/photo-url-cache';

import {
  servFetchMyDayPhotos,
  servFetchPhotoComments,
  servFetchPhotoDetail,
  servFetchRoomPhotos,
} from './photo-services';

/** 그룹 친구가 언제든 올리거나 반응을 달아서, 사진 상세에 다시 들어오면 새로 읽습니다. */
const PHOTO_STALE_TIME_MS = 30_000;

/** 사진 도메인의 쿼리 */
export const photoQueries = {
  ofDay: (roomId: string, date: string) =>
    queryOptions({
      queryKey: ['photos', 'day', roomId, date] as const,
      queryFn: ({ signal }) => servFetchRoomPhotos(roomId, date, signal),
      staleTime: PHOTO_STALE_TIME_MS,
      ...PHOTO_URL_CACHE,
    }),
  detail: (roomId: string, photoId: string) =>
    queryOptions({
      queryKey: ['photos', 'detail', roomId, photoId] as const,
      queryFn: ({ signal }) => servFetchPhotoDetail(roomId, photoId, signal),
      staleTime: PHOTO_STALE_TIME_MS,
    }),
  comments: (roomId: string, photoId: string) =>
    queryOptions({
      queryKey: ['photos', 'comments', roomId, photoId] as const,
      queryFn: ({ signal }) => servFetchPhotoComments(roomId, photoId, signal),
      staleTime: PHOTO_STALE_TIME_MS,
    }),
  /** 그날 올린 내 사진. 프로필 사진 상세에서 넘겨 봅니다. */
  mineOfDay: (date: string) =>
    queryOptions({
      queryKey: ['photos', 'mine', date] as const,
      queryFn: ({ signal }) => servFetchMyDayPhotos(date, signal),
      ...PHOTO_URL_CACHE,
    }),
};
