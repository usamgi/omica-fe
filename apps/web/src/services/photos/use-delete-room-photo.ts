import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useTodayShotStore } from '@/shared/stores/today-shot';

import { servDeleteRoomPhoto } from './photo-services';

interface DeleteRoomPhotoVariables {
  roomId: string;
  photoId: string;
}

/**
 * @description 내 사진을 이 그룹에서만 내립니다.
 *
 * @remarks
 * 내리면 방금 보낸 사진(`today-shot`)을 비우고, 돌아간 홈에 지운 사진이 비치지 않게 홈을 바로 다시 읽습니다. 사진 쿼리는 오래된 것으로만 표시합니다. 바로 읽으면 보고 있는 사진 상세가 지운 사진을 찾지 못해 에러 안내로 바뀌고, 상세가 실패를 사진 위 토스트로 알리므로 공통 토스트는 띄우지 않습니다(`isSilent`).
 * @public
 */
export function useDeleteRoomPhoto() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ roomId, photoId }: DeleteRoomPhotoVariables) =>
      servDeleteRoomPhoto(roomId, photoId),
    onSuccess: () => {
      useTodayShotStore.getState().clearSent();
      void queryClient.invalidateQueries({ queryKey: ['home'], refetchType: 'all' });
      void queryClient.invalidateQueries({ queryKey: ['rooms'] });
      void queryClient.invalidateQueries({ queryKey: ['photos'], refetchType: 'none' });
    },
    meta: { isSilent: true },
  });
}
