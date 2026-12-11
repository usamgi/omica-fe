import { useMutation, useQueryClient } from '@tanstack/react-query';

import { roomsQueries } from './queries';
import { servSetRoomFavorite } from './rooms-services';

/**
 * @description 그룹 즐겨찾기를 켜거나 끕니다.
 *
 * @remarks
 * 누르자마자 별이 바뀌도록 그룹 상세와 내 그룹 목록의 캐시를 먼저 고치고, 실패하면 되돌립니다. 실패 토스트는 `MutationCache`가 띄웁니다.
 * 끝나면 목록을 다시 읽어 서버의 정렬을 따릅니다.
 * @public
 */
export function useRoomFavorite(roomId: string) {
  const queryClient = useQueryClient();
  const detailKey = roomsQueries.detail(roomId).queryKey;
  const listKey = roomsQueries.list().queryKey;

  return useMutation({
    mutationFn: (isFavorite: boolean) => servSetRoomFavorite(roomId, isFavorite),
    onMutate: async (isFavorite) => {
      await Promise.all([
        queryClient.cancelQueries({ queryKey: detailKey }),
        queryClient.cancelQueries({ queryKey: listKey }),
      ]);
      const previousDetail = queryClient.getQueryData(detailKey);
      const previousList = queryClient.getQueryData(listKey);
      queryClient.setQueryData(detailKey, (room) => room && { ...room, isFavorite });
      queryClient.setQueryData(listKey, (rooms) =>
        rooms?.map((room) => (room.roomId === roomId ? { ...room, isFavorite } : room)),
      );
      return { previousDetail, previousList };
    },
    onError: (_error, _isFavorite, context) => {
      queryClient.setQueryData(detailKey, context?.previousDetail);
      queryClient.setQueryData(listKey, context?.previousList);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: listKey }),
    meta: { fallbackMessage: '즐겨찾기를 바꾸지 못했어요. 다시 시도해 주세요' },
  });
}
