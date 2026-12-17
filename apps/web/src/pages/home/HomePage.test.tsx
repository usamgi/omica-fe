import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/shared/api/api-fetch';
import { useToastStore } from '@/shared/ui/toast/toast-store';

import { arrivalMessage } from './arrival-message';
import type { HomeBoard } from './home-types';
import { HomePage } from './HomePage';

const homeBoardState = vi.hoisted(() => ({ current: {} as Record<string, unknown> }));

vi.mock('@/services/home/use-home-board', () => ({
  useHomeBoard: () => homeBoardState.current,
}));

const realtimeState = vi.hoisted(() => ({ onArrival: null as ((name: string) => void) | null }));

vi.mock('@/services/home/use-home-realtime', () => ({
  useHomeRealtime: (onArrival: (name: string) => void) => {
    realtimeState.onArrival = onArrival;
  },
}));

vi.mock('./use-midnight-refresh', () => ({ useMidnightRefresh: () => undefined }));

vi.mock('@/services/notifications/use-has-unread-notification', () => ({
  useHasUnreadNotification: () => true,
}));

vi.mock('./HomeScreen', () => ({
  HomeScreen: ({
    board,
    hasNewNotification,
  }: {
    board: HomeBoard;
    hasNewNotification: boolean;
  }) => (
    <p>
      홈 화면: 친구 {board.friendCount}명, 알림 {hasNewNotification ? '있음' : '없음'}
    </p>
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
});
