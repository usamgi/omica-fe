import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import { missionQueries } from '@/services/missions/queries';
import { DAY_MS, KST_OFFSET_MS, toKstDayKey } from '@/shared/lib/date';

/** 기기 시계가 서버보다 빨라 자정에 받은 미션이 아직 어제면, 이만큼 뒤에 다시 받습니다. */
const MIDNIGHT_RETRY_DELAY_MS = 1_000;
/** 시계가 크게 틀린 기기에서 끝없이 다시 받지 않도록 둔 상한입니다. 그 뒤는 화면 복귀나 보내기 거절 때 맞춥니다. */
const MAX_MIDNIGHT_RETRIES = 5;

/**
 * @description 촬영 화면을 켜 둔 채 한국 시간 자정이 지나면 오늘 미션을 다시 읽습니다.
 *
 * @remarks
 * 받은 미션의 날짜가 아직 어제면 1초 간격으로 최대 5번 다시 받습니다. 찍은 사진의 미션은 `useShotFlow`가 따로 들고 있어 바뀌지 않습니다.
 * @internal
 */
export function useMidnightMissionRefresh() {
  const queryClient = useQueryClient();

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let isActive = true;

    const scheduleNextMidnight = () => {
      const msUntilMidnight = DAY_MS - ((Date.now() + KST_OFFSET_MS) % DAY_MS);

      timer = setTimeout(() => void refreshMission(MAX_MIDNIGHT_RETRIES), msUntilMidnight);
    };

    const refreshMission = async (retriesLeft: number) => {
      const mission = await queryClient
        .query({ ...missionQueries.today(), staleTime: 0 })
        .catch(() => null);
      if (!isActive) return;

      const isStillYesterday = mission !== null && mission.missionDate !== toKstDayKey(Date.now());
      if (isStillYesterday && retriesLeft > 0) {
        timer = setTimeout(() => void refreshMission(retriesLeft - 1), MIDNIGHT_RETRY_DELAY_MS);
        return;
      }

      scheduleNextMidnight();
    };

    scheduleNextMidnight();

    return () => {
      isActive = false;
      clearTimeout(timer);
    };
  }, [queryClient]);
}
