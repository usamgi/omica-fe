import { useQueryClient } from '@tanstack/react-query';
import { useRef } from 'react';

import type { PhotoInteraction } from '@/services/home/home-stream';
import { usePhotoStream } from '@/services/home/use-photo-stream';

import { servFetchRoomPhotos } from './photo-services';
import { photoQueries } from './queries';

/**
 * @description 사진 상세를 보는 동안 친구가 이모티콘이나 답글을 남기면 그날 사진에 바로 반영합니다.
 *
 * @remarks
 * 홈과 같은 실시간 연결을 씁니다. 열린 날은 바뀐 사진의 이모티콘을, 잠긴 날은 이모티콘 수와 채팅 수를 다시 읽습니다. 끊긴 동안 60초마다, 다시 연결되면 한 번 그날 사진을 모두 맞춥니다.
 * @param isLocked 그날 사진이 잠겨 있는지. 이 화면에서 내 사진을 지워 잠긴 것도 `true`로 넘깁니다.
 * @public
 */
export function usePhotoInteractionRealtime(roomId: string, date: string, isLocked: boolean) {
  const queryClient = useQueryClient();
  const countsRequestRef = useRef<AbortController | null>(null);
  const { queryKey: dayKey } = photoQueries.ofDay(roomId, date);

  /** 목록을 통째로 바꾸면 새 사진이 끼어 보던 사진이 밀리고 서명 URL이 바뀌어 사진이 깜빡이므로, 수와 잠김만 옮깁니다. */
  const refreshCounts = async () => {
    countsRequestRef.current?.abort();
    const controller = new AbortController();
    countsRequestRef.current = controller;

    const latest = await servFetchRoomPhotos(roomId, date, controller.signal).catch(() => null);
    if (!latest || controller.signal.aborted) return;

    const latestById = new Map(latest.content.map((photo) => [photo.photoId, photo]));
    queryClient.setQueryData(dayKey, (day) =>
      day
        ? {
            ...day,
            content: day.content.map((photo) => {
              const { isOpen, reactionCount, commentCount } =
                latestById.get(photo.photoId) ?? photo;
              return { ...photo, isOpen, reactionCount, commentCount };
            }),
          }
        : day,
    );
    // 수만 옮긴 목록이 새로 읽은 것으로 남으면, 그룹 상세로 돌아갔을 때 그사이 올라온 사진이 빠져 보인다
    void queryClient.invalidateQueries({ queryKey: dayKey, refetchType: 'none' });
  };

  const refreshAll = () => {
    if (isLocked) void refreshCounts();
    else void queryClient.invalidateQueries({ queryKey: ['photos', 'detail', roomId] });
  };

  const handleInteraction = ({ roomId: changedRoomId, photoId, kind }: PhotoInteraction) => {
    if (changedRoomId !== roomId) return;
    if (isLocked) {
      const day = queryClient.getQueryData(dayKey);
      if (day?.content.some((photo) => photo.photoId === photoId)) void refreshCounts();
      return;
    }
    if (kind === 'REACTION') {
      void queryClient.invalidateQueries({
        queryKey: photoQueries.detail(roomId, photoId).queryKey,
      });
    }
  };

  usePhotoStream({
    onPhotoInteraction: handleInteraction,
    onReconnect: refreshAll,
    onOfflinePoll: refreshAll,
  });
}
