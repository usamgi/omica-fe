import { useMutation, useQueryClient } from '@tanstack/react-query';

import { servMarkTodayMissionSeen } from './mission-services';
import { missionQueries } from './queries';

/**
 * @description 오늘 키워드 등장 인터랙션을 봤다고 서버에 남깁니다.
 *
 * @remarks
 * 성공하면 오늘 미션 캐시의 `seen`을 `true`로 바꿔, 같은 날 다시 들어와도 인트로가 돌지 않게 합니다. 실패해도 알리지 않습니다. 다음 진입에서 인트로가 한 번 더 도는 것이 전부입니다.
 * @public
 */
export function useMarkTodayMissionSeen() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => servMarkTodayMissionSeen(),
    onSuccess: () => {
      queryClient.setQueryData(missionQueries.today().queryKey, (mission) =>
        mission ? { ...mission, seen: true } : mission,
      );
    },
    meta: { isSilent: true },
  });
}
