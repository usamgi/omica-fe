import { useEffect } from 'react';
import { useLocation } from 'react-router';

import { getErrorMessage, isRetryableError } from '@/shared/api/error-message';
import type { HomeBoardResponse } from '@/services/home/home-types';
import type { MissionResponse } from '@/services/missions/mission-types';
import { useHomeBoard } from '@/services/home/use-home-board';
import { useHomeRealtime } from '@/services/home/use-home-realtime';
import { useMarkTodayMissionSeen } from '@/services/missions/use-mark-today-mission-seen';
import { useTodayMission } from '@/services/missions/use-today-mission';
import { useHasUnreadNotification } from '@/services/notifications/use-has-unread-notification';
import { notifyAppPushOpenReady, refreshAppPushToken } from '@/shared/push/app-push';
import { useToast } from '@/shared/ui/toast';

import { arrivalMessage } from './arrival-message';
import { useMidnightRefresh, useWaitsForToday } from './day-change';
import { toHomeBoard, toTodayMission } from './home-board-mapper';
import { HomeError, HomeLoading } from './HomeFallback';
import { HomeScreen } from './HomeScreen';
import { pickMockBoard } from './mock/board';
import { MOCK_MISSION } from './mock/home';

/** 렌더마다 다시 바꾸지 않도록 모듈 위에 둡니다. */
function selectHomeData(response: HomeBoardResponse) {
  return { board: toHomeBoard(response), mission: toTodayMission(response) };
}

/** 캐시의 미션이 보드보다 앞선 날 것이면(자정 전에 받아 둔 것) 그날의 "봄"은 새 날과 상관없어 안 본 것으로 칩니다. */
function hasSeenOnBoardDay(mission: MissionResponse, boardDate: string | undefined) {
  if (boardDate !== undefined && mission.missionDate !== boardDate) return false;

  return mission.seen;
}

/**
 * @description 서버에 오늘 키워드를 봤다고 남아 있는지 읽고, 인트로를 본 뒤 남깁니다.
 *
 * @remarks
 * 미션을 읽는 동안 `isPending`이 `true`입니다. 읽지 못하면(오늘 미션이 없을 때 포함) 본 것으로 쳐서 인트로를 틀지 않습니다. 인트로 때문에 홈이 막히지 않게 하려는 것입니다.
 * @param boardDate 홈 보드의 미션 날짜. 캐시의 미션이 어제 것인지 가릅니다.
 */
function useKeywordSeen(boardDate: string | undefined) {
  const { data, isPending } = useTodayMission();
  const { mutate } = useMarkTodayMissionSeen();
  const hasSeen = data ? hasSeenOnBoardDay(data, boardDate) : true;

  return { isPending, hasSeen, onSeen: () => mutate() };
}

function ServerHome() {
  const { data, isPending, error, refetch } = useHomeBoard(selectHomeData);
  const keyword = useKeywordSeen(data?.board.missionDate);
  const hasUnread = useHasUnreadNotification();
  const showToast = useToast();

  const waitsForToday = useWaitsForToday(data?.board.missionDate, refetch);

  useMidnightRefresh();
  useEffect(() => {
    refreshAppPushToken();
    notifyAppPushOpenReady();
  }, []);
  useHomeRealtime((authorName) => {
    if (!data?.mission) return;

    const isBeforeShoot = data.board.myPhoto === null;
    showToast(arrivalMessage(authorName, data.mission.word, isBeforeShoot), { hasCheck: false });
  });

  if (isPending || waitsForToday || keyword.isPending) return <HomeLoading />;
  if (!data) {
    return (
      <HomeError
        message={getErrorMessage(error)}
        onRetry={isRetryableError(error) ? () => void refetch() : undefined}
      />
    );
  }

  return (
    <HomeScreen
      board={data.board}
      mission={data.mission}
      hasNewNotification={hasUnread}
      keyword={keyword}
    />
  );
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
