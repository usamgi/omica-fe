import { useMutation, useQueryClient } from '@tanstack/react-query';

import { servUpdateMyInfo } from './member-services';
import { membersQueries } from './queries';

/**
 * @description 내 닉네임을 바꿉니다.
 *
 * @remarks 저장되면 내 정보 캐시의 닉네임을 바로 바꿔, 다시 읽지 않아도 화면에 보입니다. 실패 토스트는 `MutationCache`가 띄웁니다. `NICKNAME_INVALID`면 서버 문구를 씁니다.
 * @public
 */
export function useUpdateNickname() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (nickname: string) => servUpdateMyInfo({ nickname }),
    onSuccess: ({ nickname }) => {
      queryClient.setQueryData(
        membersQueries.me().queryKey,
        (info) => info && { ...info, nickname },
      );
    },
    meta: { fallbackMessage: '저장하지 못했어요. 다시 시도해 주세요' },
  });
}
