import { useMutation, useQueryClient } from '@tanstack/react-query';

import { homeQueries } from '@/services/home/queries';
import { roomsQueries } from '@/services/rooms/queries';

import { servJoinInvite } from './invite-services';
import { inviteQueries } from './queries';

/**
 * @description 초대받은 그룹에 들어갑니다.
 *
 * @remarks
 * 실패 토스트는 `MutationCache`가 띄웁니다. 잘못된 코드, 이미 참여, 정원 초과 같은 안내는 서버 문구를 그대로 씁니다.
 * 들어가면 초대 미리보기(인원, 멤버), 내 그룹 목록, 홈 보드를 다시 읽습니다.
 * @public
 */
export function useJoinInvite(code: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (nickname: string) => servJoinInvite(code, { nickname }),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: inviteQueries.detail(code).queryKey }),
        queryClient.invalidateQueries({ queryKey: roomsQueries.list().queryKey }),
        queryClient.invalidateQueries({ queryKey: homeQueries.board().queryKey }),
      ]),
    meta: { fallbackMessage: '그룹에 참여하지 못했어요. 다시 시도해 주세요' },
  });
}
