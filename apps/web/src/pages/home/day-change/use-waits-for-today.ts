import { useEffect, useState } from 'react';

import { toKstDayKey } from '@/shared/lib/date';

/**
 * @description 홈에 들어왔을 때 캐시의 보드가 지난 날 것이면, 새로 받을 때까지 기다려야 하는지 알려 줍니다.
 *
 * @remarks
 * 자정을 넘겨 촬영 화면에서 돌아오면 캐시에 어제 보드가 남아 있습니다. 그것을 먼저 그리면 내려앉기와 날짜가 바뀐 인트로가 한꺼번에 돌아서, 들어올 때 한 번 다시 받고 그동안 기다리게 합니다. 받기가 끝나면 날짜와 상관없이 기다림을 풀어, 기기 시계가 틀려도 화면이 막히지 않습니다.
 * @param missionDate 지금 캐시에 있는 보드의 미션 날짜. 가짜 보드처럼 없으면 기다리지 않습니다.
 * @param refetch 보드를 다시 받는 함수
 * @internal
 */
export function useWaitsForToday(missionDate: string | undefined, refetch: () => Promise<unknown>) {
  const [today] = useState(() => toKstDayKey(Date.now()));
  const [isWaiting, setIsWaiting] = useState(
    () => missionDate !== undefined && missionDate !== today,
  );

  useEffect(() => {
    if (!isWaiting) return;

    let isActive = true;
    void refetch().finally(() => {
      if (isActive) setIsWaiting(false);
    });

    return () => {
      isActive = false;
    };
  }, [isWaiting, refetch]);

  return isWaiting && missionDate !== today;
}
