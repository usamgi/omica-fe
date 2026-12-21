import { useEffect, useState } from 'react';

import { formatCountdown, msUntilKstMidnight } from './countdown';

const TICK_MS = 1000;

/**
 * @description 한국 시간 자정까지 남은 시간을 1초마다 갱신해 돌려줍니다.
 *
 * @returns `12:02:12` 모양의 문자열
 * @internal
 */
export function useCountdown() {
  const [remainingMs, setRemainingMs] = useState(() => msUntilKstMidnight(Date.now()));

  useEffect(() => {
    const timer = setInterval(() => setRemainingMs(msUntilKstMidnight(Date.now())), TICK_MS);

    return () => clearInterval(timer);
  }, []);

  return formatCountdown(remainingMs);
}
