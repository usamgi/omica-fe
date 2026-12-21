import { useMutation, useQueryClient } from '@tanstack/react-query';

import { roomsQueries } from './queries';
import { servCreateRoom } from './rooms-services';
import type { RoomCreateRequest } from './rooms-types';

/**
 * @description 그룹을 만듭니다.
 *
 * @remarks 실패 토스트는 `MutationCache`가 띄웁니다. 만들면 내 그룹 목록을 다시 읽어 새 그룹이 보이게 합니다. 성공한 뒤 어디로 갈지는 화면이 정합니다.
 * @public
 */
export function useCreateRoom() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: RoomCreateRequest) => servCreateRoom(body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: roomsQueries.list().queryKey }),
    meta: { fallbackMessage: '그룹을 만들지 못했어요. 다시 시도해 주세요' },
  });
}
