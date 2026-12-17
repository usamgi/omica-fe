import { useLocation } from 'react-router';

import { getErrorMessage, isRetryableError } from '@/shared/api/error-message';
import type { HomeBoardResponse } from '@/services/home/home-types';
import { useHomeBoard } from '@/services/home/use-home-board';
import { useHomeRealtime } from '@/services/home/use-home-realtime';
import { useHasUnreadNotification } from '@/services/notifications/use-has-unread-notification';
import { useToast } from '@/shared/ui/toast';

import { arrivalMessage } from './arrival-message';
import { toHomeBoard, toTodayMission } from './home-board-mapper';
import { HomeError, HomeLoading } from './HomeFallback';
import { HomeScreen } from './HomeScreen';
import { pickMockBoard } from './mock/board';
import { MOCK_MISSION } from './mock/home';
import { useMidnightRefresh } from './use-midnight-refresh';
import { useWaitsForToday } from './use-waits-for-today';

/** 렌더마다 다시 바꾸지 않도록 모듈 위에 둡니다. */
function selectHomeData(response: HomeBoardResponse) {
  return { board: toHomeBoard(response), mission: toTodayMission(response) };
}

function ServerHome() {
  const { data, isPending, error, refetch } = useHomeBoard(selectHomeData);
  const hasUnread = useHasUnreadNotification();
  const showToast = useToast();

  const waitsForToday = useWaitsForToday(data?.board.missionDate, refetch);

  useMidnightRefresh();
  useHomeRealtime((authorName) => {
    if (!data?.mission) return;

    const isBeforeShoot = data.board.myPhoto === null;
    showToast(arrivalMessage(authorName, data.mission.word, isBeforeShoot), { hasCheck: false });
  });

  if (isPending || waitsForToday) return <HomeLoading />;
  if (!data) {
    return (
      <HomeError
        message={getErrorMessage(error)}
        onRetry={isRetryableError(error) ? () => void refetch() : undefined}
      />
    );
  }

  return <HomeScreen board={data.board} mission={data.mission} hasNewNotification={hasUnread} />;
}

/**
 * @description 홈 화면
 *
 * @remarks
 * 개발 서버에서 주소에 `?mock=before|after|few|empty`가 있으면 서버를 부르지 않고 가짜 보드를 그립니다.
 * @internal
 * @name HomePage
 */
export function HomePage() {
  const { search } = useLocation();
  const isMockMode = import.meta.env.DEV && new URLSearchParams(search).has('mock');

  if (isMockMode) {
    return (
      <HomeScreen board={pickMockBoard(search)} mission={MOCK_MISSION} hasNewNotification={false} />
    );
  }

  return <ServerHome />;
}
