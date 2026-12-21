import { useMutation, useQueryClient } from '@tanstack/react-query';

import { servDeleteProfileImage } from './member-services';
import { membersQueries } from './queries';

/**
 * @description 프로필 사진을 기본 이미지로 되돌립니다.
 *
 * @remarks 되돌리면 내 정보 캐시의 프로필 사진을 비워 닉네임 첫 글자가 바로 보입니다. 실패 토스트는 `MutationCache`가 띄웁니다.
 * @public
 */
export function useDeleteProfileImage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: servDeleteProfileImage,
    onSuccess: () => {
      queryClient.setQueryData(
        membersQueries.me().queryKey,
        (info) => info && { ...info, profileImageUrl: null },
      );
    },
    meta: { fallbackMessage: '기본 이미지로 바꾸지 못했어요. 다시 시도해 주세요' },
  });
}
