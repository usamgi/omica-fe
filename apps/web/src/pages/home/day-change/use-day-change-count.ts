import { useState } from 'react';

/**
 * @description 홈을 켜 둔 동안 보드의 미션 날짜가 바뀐 횟수를 돌려줍니다.
 *
 * @remarks
 * 자정이 지나 새 날 보드가 오면 1씩 늘어, 홈이 이 값으로 인트로를 다시 틀고 단어 카드를 펼친 채 다시 그립니다. 가짜 보드처럼 날짜가 없으면 늘지 않습니다.
 * @param missionDate 지금 보드의 미션 날짜
 * @internal
 */
export function useDayChangeCount(missionDate: string | undefined) {
  const [seen, setSeen] = useState({ missionDate, count: 0 });

  if (missionDate !== seen.missionDate) {
    const isNewDay = seen.missionDate !== undefined && missionDate !== undefined;
    setSeen({ missionDate, count: seen.count + (isNewDay ? 1 : 0) });
  }

  return seen.count;
}
