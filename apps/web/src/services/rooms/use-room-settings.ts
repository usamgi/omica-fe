import { useMutation, useQueryClient } from '@tanstack/react-query';

import { homeQueries } from '@/services/home/queries';

import { roomsQueries } from './queries';
import { servLeaveRoom, servUpdateMyRoomNickname, servUpdateRoom } from './rooms-services';
import type { RoomUpdateRequest } from './rooms-types';

/**
 * @description 그룹 이름이나 대표 이모지를 바꿉니다.
 *
 * @remarks 실패 토스트는 `MutationCache`가 띄웁니다. 바꾸면 그룹 상세에 바로 넣고 내 그룹 목록을 다시 읽습니다.
 * @public
 */
export function useUpdateRoom(roomId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: RoomUpdateRequest) => servUpdateRoom(roomId, body),
    onSuccess: ({ name, emoji }) => {
      queryClient.setQueryData(
        roomsQueries.detail(roomId).queryKey,
        (room) => room && { ...room, name, emoji },
      );
      return queryClient.invalidateQueries({ queryKey: roomsQueries.list().queryKey });
    },
    meta: { fallbackMessage: '그룹 정보를 바꾸지 못했어요. 다시 시도해 주세요' },
  });
}

/**
 * @description 이 그룹에서 쓰는 내 닉네임을 바꿉니다.
 *
 * @remarks 실패 토스트는 `MutationCache`가 띄웁니다. 바꾸면 받은 그룹 상세를 넣고, 닉네임이 보이는 멤버 목록을 다시 읽습니다.
 * @public
 */
export function useUpdateMyRoomNickname(roomId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (nickname: string) => servUpdateMyRoomNickname(roomId, { nickname }),
    onSuccess: (room) => {
      queryClient.setQueryData(roomsQueries.detail(roomId).queryKey, room);
      return queryClient.invalidateQueries({ queryKey: roomsQueries.members(roomId).queryKey });
    },
    meta: { fallbackMessage: '닉네임을 바꾸지 못했어요. 다시 시도해 주세요' },
  });
}

/**
 * @description 그룹에서 나갑니다.
 *
 * @remarks 실패 토스트는 `MutationCache`가 띄웁니다. 나가면 내 그룹 목록과 홈 보드를 다시 읽습니다. 어디로 갈지는 화면이 정합니다.
 * @public
 */
export function useLeaveRoom(roomId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => servLeaveRoom(roomId),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: roomsQueries.list().queryKey }),
        queryClient.invalidateQueries({ queryKey: homeQueries.board().queryKey }),
      ]),
    meta: { fallbackMessage: '그룹에서 나가지 못했어요. 다시 시도해 주세요' },
  });
}
