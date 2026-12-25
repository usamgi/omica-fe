import { useMutation, useQueryClient } from '@tanstack/react-query';

import { ApiError } from '@/shared/api/api-fetch';

import { servSharePhoto } from './photo-services';

/** 이미 올린 사진을 더 올릴 때 넘기는 값 */
export interface SharePhotoInput {
  photoId: string;
  /** 새로 올릴 그룹 */
  roomIds: string[];
}

/**
 * @description 이미 올린 오늘 사진을 다른 그룹에도 올립니다.
 *
 * @remarks
 * 성공하면 홈 보드, 그룹 목록, 그룹 사진을 다시 읽습니다. 실패하면 그 사이 바뀐 그룹에 맞추려고 홈 보드와 그룹 목록을, 자정이 지났으면 오늘 미션도 다시 읽습니다. 실패 토스트는 `MutationCache`가 띄웁니다.
 * @public
 */
export function useSharePhoto() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ photoId, roomIds }: SharePhotoInput) => servSharePhoto(photoId, roomIds),
    meta: { fallbackMessage: '보내지 못했어요. 다시 시도해 주세요' },
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['photos'] }),
    onError: (error) => {
      if (error instanceof ApiError && error.code === 'MISSION_NOT_TODAY') {
        void queryClient.invalidateQueries({ queryKey: ['missions'] });
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ['home'] });
      void queryClient.invalidateQueries({ queryKey: ['rooms'] });
    },
  });
}
