import { useQueryClient } from '@tanstack/react-query';

import { usePhotoStream } from '@/services/home/use-photo-stream';

import { roomsQueries } from './queries';

/**
 * @description 그룹 화면에 있는 동안 친구가 사진을 올리거나 지우면 그 화면의 데이터를 다시 읽습니다.
 *
 * @remarks
 * 홈과 같은 실시간 연결을 씁니다. `roomId`가 없으면 그룹 리스트라 어느 그룹 신호든 내 그룹 목록을 다시 읽고, 있으면 그 그룹 신호에만 날짜 탭(참여 인원), 멤버, 날짜별 사진을 다시 읽습니다. 신호의 그룹을 읽지 못하면 다시 읽습니다. 끊긴 동안 60초마다, 다시 연결되면 한 번 다시 읽습니다.
 * @param roomId 보고 있는 그룹. 그룹 리스트면 비웁니다.
 * @public
 */
export function useRoomRealtime(roomId?: string) {
  const queryClient = useQueryClient();

  const refresh = () => {
    if (!roomId) {
      void queryClient.invalidateQueries({ queryKey: roomsQueries.list().queryKey });
      return;
    }
    void queryClient.invalidateQueries({ queryKey: roomsQueries.missions(roomId).queryKey });
    void queryClient.invalidateQueries({ queryKey: roomsQueries.members(roomId).queryKey });
    void queryClient.invalidateQueries({ queryKey: ['photos', 'day', roomId] });
  };

  const refreshIfThisRoom = (changedRoomId: string | null) => {
    if (!roomId || changedRoomId === null || changedRoomId === roomId) refresh();
  };

  usePhotoStream({
    onNewPhoto: refreshIfThisRoom,
    onPhotoRemoved: refreshIfThisRoom,
    onReconnect: refresh,
    onOfflinePoll: refresh,
  });
}
