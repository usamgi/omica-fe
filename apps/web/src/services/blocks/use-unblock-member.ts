import { useMutation, useQueryClient } from '@tanstack/react-query';

import { servDeleteBlock } from './block-services';
import { blocksQueries } from './queries';

/**
 * @description 차단을 풉니다.
 *
 * @remarks 풀면 차단 목록 캐시에서 그 사람을 빼고, 그 사람의 사진과 반응이 다시 보이도록 홈, 그룹, 사진을 다시 읽습니다. 실패 토스트는 `MutationCache`가 띄웁니다.
 * @public
 */
export function useUnblockMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: servDeleteBlock,
    onSuccess: (_, memberId) => {
      queryClient.setQueryData(blocksQueries.list().queryKey, (members) =>
        members?.filter((member) => member.memberId !== memberId),
      );
      void queryClient.invalidateQueries({ queryKey: ['home'] });
      void queryClient.invalidateQueries({ queryKey: ['rooms'] });
      void queryClient.invalidateQueries({ queryKey: ['photos'] });
    },
    meta: { fallbackMessage: '차단을 풀지 못했어요. 다시 시도해 주세요' },
  });
}
