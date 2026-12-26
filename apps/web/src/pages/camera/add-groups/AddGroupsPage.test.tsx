import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { HomeBoardResponse } from '@/services/home/home-types';
import type { RoomSummaryResponse } from '@/services/rooms/rooms-types';
import { useToastStore } from '@/shared/ui/toast/toast-store';

import { AddGroupsPage } from './AddGroupsPage';

const server = vi.hoisted(() => ({
  myPhoto: null as unknown,
  rooms: [] as unknown[],
  mutate: vi.fn(),
  isPending: false,
  isSuccess: false,
}));

vi.mock('@/services/home/use-home-board', () => ({
  useHomeBoard: (select: (response: HomeBoardResponse) => unknown) => ({
    data: select({ myPhoto: server.myPhoto } as HomeBoardResponse),
    isPending: false,
    error: null,
    refetch: vi.fn(),
  }),
}));
vi.mock('@/services/rooms/use-my-rooms', () => ({
  useMyRooms: (select: (rooms: RoomSummaryResponse[]) => unknown) => ({
    data: select(server.rooms as RoomSummaryResponse[]),
    isPending: false,
    error: null,
    refetch: vi.fn(),
  }),
}));
vi.mock('@/services/photos/use-share-photo', () => ({
  useSharePhoto: () => ({
    mutate: server.mutate,
    isPending: server.isPending,
    isSuccess: server.isSuccess,
  }),
}));

const room = (roomId: string, name: string, uploadedToday: boolean) => ({
  roomId,
  name,
  uploadedToday,
  isFavorite: false,
  todayUploadedCount: 2,
});

function Address() {
  return <p>주소 {useLocation().pathname}</p>;
}

function renderPage() {
  const page = () => (
    <MemoryRouter initialEntries={['/camera/add-groups']}>
      <AddGroupsPage />
      <Address />
    </MemoryRouter>
  );
  const { rerender } = render(page());

  return { rerender: () => rerender(page()) };
}

const card = (name: string) => screen.getByRole('button', { name: new RegExp(name) });
const sendButton = () => screen.getByRole('button', { name: '다음' });

beforeEach(() => {
  server.myPhoto = { photoId: 'p-me', thumbnailUrl: '/me.jpg', caption: '하늘', rooms: [] };
  server.rooms = [
    room('r-1', '우리 가족', true),
    room('r-2', '회사 동기', false),
    room('r-3', '동아리', false),
  ];
  server.mutate = vi.fn();
  server.isPending = false;
  server.isSuccess = false;
  useToastStore.setState({ message: '' });
});

describe('AddGroupsPage', () => {
  it('이미 올린 그룹은 골라진 채 잠그고, 새로 고르기 전에는 보낼 수 없다', () => {
    renderPage();

    expect(card('우리 가족')).toHaveAttribute('aria-pressed', 'true');
    expect(card('우리 가족')).toBeDisabled();
    expect(card('회사 동기')).toHaveAttribute('aria-pressed', 'false');
    expect(sendButton()).toBeDisabled();
    expect(screen.queryByRole('button', { name: '다시찍기' })).not.toBeInTheDocument();
  });

  it('새로 고른 그룹만 보내고, 끝나면 알린 뒤 홈으로 간다', async () => {
    renderPage();

    await userEvent.click(card('회사 동기'));
    await userEvent.click(sendButton());

    expect(server.mutate).toHaveBeenCalledWith(
      { photoId: 'p-me', roomIds: ['r-2'] },
      expect.anything(),
    );
    const callbacks = server.mutate.mock.lastCall?.[1] as { onSuccess: () => void };
    callbacks.onSuccess();

    expect(await screen.findByText('주소 /home')).toBeInTheDocument();
    expect(useToastStore.getState().message).toBe('그룹 1곳에 더 올렸어요');
  });

  it('전체 선택은 아직 안 올린 그룹만 고르고, 다시 누르면 푼다', async () => {
    renderPage();
    const selectAll = screen.getByRole('button', { name: '전체 선택' });

    await userEvent.click(selectAll);
    expect(selectAll).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(sendButton());
    expect(server.mutate.mock.lastCall?.[0]).toEqual({ photoId: 'p-me', roomIds: ['r-2', 'r-3'] });

    await userEvent.click(selectAll);
    expect(card('회사 동기')).toHaveAttribute('aria-pressed', 'false');
    expect(card('우리 가족')).toHaveAttribute('aria-pressed', 'true');
  });

  it.each([
    ['보내는 중에는', 'isPending'],
    ['보낸 뒤 홈으로 가기 전에는', 'isSuccess'],
  ] as const)('%s 뒤로 가기와 그룹 선택, 전송을 막는다', async (_label, state) => {
    const { rerender } = renderPage();
    await userEvent.click(card('회사 동기'));
    expect(sendButton()).toBeEnabled();
    server[state] = true;
    rerender();

    await userEvent.click(screen.getByRole('button', { name: /뒤로/ }));

    expect(screen.getByText('주소 /camera/add-groups')).toBeInTheDocument();
    expect(card('동아리')).toBeDisabled();
    expect(sendButton()).toBeDisabled();
  });

  it('오늘 올린 사진이 없으면 홈으로 돌려보낸다', () => {
    server.myPhoto = null;
    renderPage();

    expect(screen.getByText('주소 /home')).toBeInTheDocument();
  });
});
