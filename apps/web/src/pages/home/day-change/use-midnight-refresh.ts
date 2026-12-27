import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import { msUntilKstMidnight } from '@/pages/home/today-word/countdown';
import { homeQueries } from '@/services/home/queries';
import { missionQueries } from '@/services/missions/queries';
import { toKstDayKey } from '@/shared/lib/date';

/** 기기 시계가 서버보다 빨라 자정에 받은 보드가 아직 어제면, 이만큼 뒤에 다시 받습니다. */
const MIDNIGHT_RETRY_DELAY_MS = 1_000;
/** 시계가 크게 틀린 기기에서 끝없이 다시 받지 않도록 둔 상한입니다. 그 뒤는 화면 복귀와 20분 주기가 맞춥니다. */
const MAX_MIDNIGHT_RETRIES = 5;

/**
 * @description 홈에 있는 동안 한국 시간 자정이 되면 바로 홈 보드와 오늘 미션을 다시 읽습니다.
 *
 * @remarks
 * 받은 보드의 날짜가 아직 어제면 1초 간격으로 최대 5번 다시 받아, 기기와 서버의 시계가 조금 어긋나도 새 단어로 바뀝니다. 다 받은 뒤 다음 자정을 다시 기다리고, 화면을 떠나면 멈춥니다.
 * @internal
 */
export function useMidnightRefresh() {
  const queryClient = useQueryClient();

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let isActive = true;

    const scheduleNextMidnight = () => {
      timer = setTimeout(() => {
        void queryClient.invalidateQueries({ queryKey: missionQueries.today().queryKey });
        void refreshBoard(MAX_MIDNIGHT_RETRIES);
      }, msUntilKstMidnight(Date.now()));
    };

    const refreshBoard = async (retriesLeft: number) => {
      const board = await queryClient
        .query({ ...homeQueries.board(), staleTime: 0 })
        .catch(() => null);
      if (!isActive) return;

      const isStillYesterday = board !== null && board.missionDate !== toKstDayKey(Date.now());
      if (isStillYesterday && retriesLeft > 0) {
        timer = setTimeout(() => void refreshBoard(retriesLeft - 1), MIDNIGHT_RETRY_DELAY_MS);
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
