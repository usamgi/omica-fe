import { useQueries, useQuery } from '@tanstack/react-query';
import { useState } from 'react';

import { roomsQueries } from '@/services/rooms/queries';
import type { RoomDetailResponse } from '@/services/rooms/rooms-types';

import type { CommentResponse, ReactionResponse, RoomPhotoResponse } from './photo-types';
import { photoQueries } from './queries';

/** 그룹의 그날 사진과 사진마다 붙은 이모티콘, 댓글 */
export interface RoomDayPhotos {
  room: RoomDetailResponse;
  /** 올린 시각 최신순 */
  photos: RoomPhotoResponse[];
  /** 열린 사진의 id마다 붙은 이모티콘 */
  reactions: Record<string, ReactionResponse[]>;
  /** 열린 사진의 id마다 오래된 순 댓글 */
  comments: Record<string, CommentResponse[]>;
  /** 열린 사진의 id마다 아직 읽지 않은 이전 댓글 수 */
  previousCommentCounts: Record<string, number>;
}

function byPhotoId<Item>(photoIds: readonly string[], lists: readonly (Item[] | undefined)[]) {
  return Object.fromEntries(photoIds.map((photoId, index) => [photoId, lists[index] ?? []]));
}

/**
 * @description 그룹의 그날 사진을 넘겨 보는 데 필요한 것을 한꺼번에 읽습니다.
 *
 * @remarks
 * 열린 사진마다 상세(이모티콘)와 댓글을 함께 읽고, 잠긴 사진은 서버가 주지 않아 읽지 않습니다. 처음에는 `photoId`가 든 목록을 모두 읽을 때까지 기다리고, 그때 하나라도 실패하면 빈 칸으로 그리지 않고 `error`만 돌려줍니다. 한 번 모두 읽은 뒤에는 다시 읽는 중이거나 실패해도 받아 둔 것으로 `data`를 계속 돌려줘, 보던 화면이 사라지지 않습니다.
 * @param photoId 처음 보여 줄 사진. 캐시의 목록에 없으면 다시 읽은 목록을 기다리고, 다시 읽어도 없으면 `data`와 `error` 없이 읽기를 마칩니다.
 * @returns 보여 줄 수 있으면 `data`, 처음 읽는 중인지 `isPending`, 처음 읽다 실패한 에러 `error`
 * @public
 */
export function useRoomDayPhotos(roomId: string, date: string, photoId: string) {
  const room = useQuery(roomsQueries.detail(roomId));
  const day = useQuery({ ...photoQueries.ofDay(roomId, date), refetchOnMount: 'always' });
  const hasPhoto = Boolean(day.data?.content.some((photo) => photo.photoId === photoId));
  const openIds = (day.data?.content ?? [])
    .filter((photo) => photo.isOpen)
    .map((photo) => photo.photoId);
  const details = useQueries({ queries: openIds.map((id) => photoQueries.detail(roomId, id)) });
  const comments = useQueries({ queries: openIds.map((id) => photoQueries.comments(roomId, id)) });

  const all = [room, day, ...details, ...comments];
  const firstError = all.find((query) => query.error)?.error ?? null;
  const isLoading = all.some((query) => query.isPending) || (!hasPhoto && day.isFetching);
  const isComplete = Boolean(room.data && hasPhoto) && !isLoading && !firstError;
  const [hasShown, setHasShown] = useState(false);
  if (isComplete && !hasShown) setHasShown(true);

  const canShow = Boolean(room.data && day.data) && (hasShown || isComplete);
  const data: RoomDayPhotos | undefined =
    canShow && room.data && day.data
      ? {
          room: room.data,
          photos: day.data.content,
          reactions: byPhotoId(
            openIds,
            details.map((query) => query.data?.reactions),
          ),
          comments: byPhotoId(
            openIds,
            comments.map((query) => query.data?.comments),
          ),
          previousCommentCounts: Object.fromEntries(
            openIds.map((id, index) => [id, comments[index]?.data?.previousCount ?? 0]),
          ),
        }
      : undefined;

  return {
    data,
    isPending: !canShow && !firstError && isLoading,
    error: canShow ? null : firstError,
  };
}
