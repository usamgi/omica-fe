import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/shared/api/api-fetch';
import { DAY_MS, toKstDayKey } from '@/shared/lib/date';
import { useToastStore } from '@/shared/ui/toast/toast-store';

import { arrivalMessage } from './arrival-message';
import type { HomeBoard } from './home-types';
import { HomePage } from './HomePage';

const homeBoardState = vi.hoisted(() => ({ current: {} as Record<string, unknown> }));

vi.mock('@/services/home/use-home-board', () => ({
  useHomeBoard: () => homeBoardState.current,
}));

function keywordLabel(hasSeen: boolean | undefined) {
  if (hasSeen === undefined) return '모름';

  return hasSeen ? '봄' : '안 봄';
}

const realtimeState = vi.hoisted(() => ({ onArrival: null as ((name: string) => void) | null }));

vi.mock('@/services/home/use-home-realtime', () => ({
  useHomeRealtime: (onArrival: (name: string) => void) => {
    realtimeState.onArrival = onArrival;
  },
}));

vi.mock('./day-change/use-midnight-refresh', () => ({ useMidnightRefresh: () => undefined }));

const missionState = vi.hoisted(() => ({
  current: { isPending: false, data: { seen: false } } as Record<string, unknown>,
}));
const markSeen = vi.hoisted(() => vi.fn());

vi.mock('@/services/missions/use-today-mission', () => ({
  useTodayMission: () => missionState.current,
}));

vi.mock('@/services/missions/use-mark-today-mission-seen', () => ({
  useMarkTodayMissionSeen: () => ({ mutate: markSeen }),
}));

vi.mock('@/services/notifications/use-has-unread-notification', () => ({
  useHasUnreadNotification: () => true,
}));

vi.mock('./HomeScreen', () => ({
  HomeScreen: ({
    board,
    hasNewNotification,
    keyword,
  }: {
    board: HomeBoard;
    hasNewNotification: boolean;
    keyword?: { hasSeen: boolean; onSeen: () => void };
  }) => (
    <>
      <p>
        홈 화면: 친구 {board.friendCount}명, 알림 {hasNewNotification ? '있음' : '없음'}
      </p>
      <p>키워드 {keywordLabel(keyword?.hasSeen)}</p>
      <button type="button" onClick={keyword?.onSeen}>
        키워드 봄 남기기
      </button>
    </>
  ),
}));

const serverBoard: HomeBoard = { myPhoto: null, friendPhotos: [], friendCount: 2 };

function renderHome(path = '/home') {
  render(
    <MemoryRouter initialEntries={[path]}>
      <HomePage />
    </MemoryRouter>,
  );
}

afterEach(() => {
  homeBoardState.current = {};
  missionState.current = { isPending: false, data: { seen: false } };
  markSeen.mockReset();
  realtimeState.onArrival = null;
});

describe('HomePage', () => {
  it('보드를 기다리는 동안에는 홈 화면을 그리지 않는다', () => {
    homeBoardState.current = { isPending: true, data: undefined };

    renderHome();

    expect(screen.queryByText(/홈 화면/)).not.toBeInTheDocument();
    expect(screen.getByRole('main')).toHaveAttribute('aria-busy', 'true');
  });

  it('캐시 보드가 지난 날 것이면 어제 보드를 그리지 않고 새로 받는 동안 기다린다', () => {
    homeBoardState.current = {
      isPending: false,
      data: { board: { ...serverBoard, missionDate: '2000-01-01' }, mission: { word: '컵' } },
      refetch: () => new Promise(() => undefined),
    };

    renderHome();

    expect(screen.queryByText(/홈 화면/)).not.toBeInTheDocument();
    expect(screen.getByRole('main')).toHaveAttribute('aria-busy', 'true');
  });

  it('보드가 오면 서버 보드와 알림 점으로 홈 화면을 그린다', () => {
    homeBoardState.current = {
      isPending: false,
      data: { board: serverBoard, mission: { word: '컵' } },
    };

    renderHome();

    expect(screen.getByText('홈 화면: 친구 2명, 알림 있음')).toBeInTheDocument();
  });

  it('보던 보드가 있으면 다시 읽기가 실패해도 실패 화면으로 바꾸지 않는다', () => {
    homeBoardState.current = {
      isPending: false,
      data: { board: serverBoard, mission: { word: '컵' } },
      error: new ApiError(0, '', { code: 'NETWORK_ERROR' }),
      refetch: vi.fn(),
    };

    renderHome();

    expect(screen.getByText('홈 화면: 친구 2명, 알림 있음')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('처음 읽다 연결이 끊기면 실패 화면을 보이고, 다시 시도하면 다시 읽는다', async () => {
    const refetch = vi.fn();
    homeBoardState.current = {
      isPending: false,
      data: undefined,
      error: new ApiError(0, '', { code: 'NETWORK_ERROR' }),
      refetch,
    };

    renderHome();

    expect(screen.getByRole('alert')).toHaveTextContent('홈을 불러오지 못했어요');
    expect(screen.getByRole('alert')).toHaveTextContent('연결이 불안정해요');
    await userEvent.click(screen.getByRole('button', { name: '다시 시도' }));
    expect(refetch).toHaveBeenCalledTimes(1);
  });

  it('다시 해도 같은 실패면 다시 시도 버튼을 보이지 않는다', () => {
    homeBoardState.current = {
      isPending: false,
      data: undefined,
      error: new ApiError(403, '요청한 작업을 수행할 권한이 없습니다.', { code: 'FORBIDDEN' }),
      refetch: vi.fn(),
    };

    renderHome();

    expect(screen.getByRole('alert')).toHaveTextContent('요청한 작업을 수행할 권한이 없습니다.');
    expect(screen.queryByRole('button', { name: '다시 시도' })).not.toBeInTheDocument();
  });

  it('개발 서버에서 ?mock=이 있으면 서버 보드 대신 가짜 보드를 그리고 실시간 연결을 걸지 않는다', () => {
    homeBoardState.current = { isPending: true, data: undefined };

    renderHome('/home?mock=empty');

    expect(screen.getByText('홈 화면: 친구 0명, 알림 없음')).toBeInTheDocument();
    expect(realtimeState.onArrival).toBeNull();
  });

  it('친구 사진이 실시간으로 들어오면 도착 토스트를 띄운다', () => {
    homeBoardState.current = {
      isPending: false,
      data: { board: serverBoard, mission: { word: '컵' } },
    };
    renderHome();

    act(() => realtimeState.onArrival?.('지우'));

    expect(useToastStore.getState().message).toBe(arrivalMessage('지우', '컵', true));
  });

  describe('오늘 키워드 봄 기록', () => {
    const readyBoard = { isPending: false, data: { board: serverBoard, mission: { word: '컵' } } };

    it('오늘 미션을 기다리는 동안에는 홈 화면을 그리지 않는다', () => {
      homeBoardState.current = readyBoard;
      missionState.current = { isPending: true, data: undefined };

      renderHome();

      expect(screen.queryByText(/홈 화면/)).not.toBeInTheDocument();
      expect(screen.getByRole('main')).toHaveAttribute('aria-busy', 'true');
    });

    it('서버의 봄 기록을 홈 화면에 넘기고, 인트로를 본 뒤 기록을 남긴다', async () => {
      homeBoardState.current = readyBoard;
      missionState.current = { isPending: false, data: { seen: false } };

      renderHome();

      expect(screen.getByText('키워드 안 봄')).toBeInTheDocument();
      await userEvent.click(screen.getByRole('button', { name: '키워드 봄 남기기' }));
      expect(markSeen).toHaveBeenCalledTimes(1);
    });

    it('받아 둔 미션이 보드보다 앞선 날 것이면 그날 본 기록과 상관없이 안 본 것으로 넘긴다', () => {
      const today = toKstDayKey(Date.now());
      homeBoardState.current = {
        isPending: false,
        data: { board: { ...serverBoard, missionDate: today }, mission: { word: '컵' } },
      };
      missionState.current = {
        isPending: false,
        data: { seen: true, missionDate: toKstDayKey(Date.now() - DAY_MS) },
      };

      renderHome();

      expect(screen.getByText('키워드 안 봄')).toBeInTheDocument();
    });

    it('받아 둔 미션이 보드와 같은 날 것이면 그 기록대로 넘긴다', () => {
      const today = toKstDayKey(Date.now());
      homeBoardState.current = {
        isPending: false,
        data: { board: { ...serverBoard, missionDate: today }, mission: { word: '컵' } },
      };
      missionState.current = { isPending: false, data: { seen: true, missionDate: today } };

      renderHome();

      expect(screen.getByText('키워드 봄')).toBeInTheDocument();
    });

    it('오늘 미션을 읽지 못하면 홈은 그대로 그리고 본 것으로 쳐서 인트로를 틀지 않는다', () => {
      homeBoardState.current = readyBoard;
      missionState.current = {
        isPending: false,
        data: undefined,
        error: new ApiError(404, '', { code: 'RESOURCE_NOT_FOUND' }),
      };

      renderHome();

      expect(screen.getByText('홈 화면: 친구 2명, 알림 있음')).toBeInTheDocument();
      expect(screen.getByText('키워드 봄')).toBeInTheDocument();
    });

    it('가짜 보드에는 봄 기록을 넘기지 않는다', () => {
      renderHome('/home?mock=empty');

      expect(screen.getByText('키워드 모름')).toBeInTheDocument();
    });
  });
});
