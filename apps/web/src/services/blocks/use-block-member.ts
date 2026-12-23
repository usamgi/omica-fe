import { useMutation, useQueryClient } from '@tanstack/react-query';

import { servCreateBlock } from './block-services';

/**
 * @description 그 사람을 차단합니다.
 *
 * @remarks
 * 차단하면 차단 목록과 홈, 그룹을 다시 읽습니다. 사진 쿼리는 다시 읽지 않고 오래된 것으로만 표시해 다음에 열 때 다시 읽습니다. 보고 있는 사진 상세가 그 사람의 사진을 찾지 못해 에러 안내로 바뀌지 않게 하려는 것입니다.
 * 사진 상세는 실패를 사진 위 토스트로 알리므로 공통 토스트는 띄우지 않습니다(`isSilent`).
 * @public
 */
export function useBlockMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: servCreateBlock,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['blocks'] });
      void queryClient.invalidateQueries({ queryKey: ['home'] });
      void queryClient.invalidateQueries({ queryKey: ['rooms'] });
      void queryClient.invalidateQueries({ queryKey: ['photos'], refetchType: 'none' });
    },
    meta: { isSilent: true },
  });
}
