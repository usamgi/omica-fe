import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useGroupCreateStore } from '@/pages/group-create/group-create-store';
import { servFetchMyRooms } from '@/services/rooms/rooms-services';
import type { RoomSummaryResponse } from '@/services/rooms/rooms-types';
import { ApiError } from '@/shared/api/api-fetch';

import { GroupListPage } from './GroupListPage';

vi.mock('@/services/rooms/rooms-services', () => ({ servFetchMyRooms: vi.fn() }));
vi.mock('@/services/rooms/use-room-realtime', () => ({ useRoomRealtime: vi.fn() }));

function room(
  roomId: string,
  name: string,
  overrides: Partial<RoomSummaryResponse> = {},
): RoomSummaryResponse {
  return {
    roomId,
    name,
    emoji: '🐣',
    memberCount: 3,
    maxMembers: 10,
    uploadedToday: false,
    isOpen: false,
    todayUploadedCount: 0,
    newReactionCount: 0,
    members: [],
    isFavorite: false,
    shareCount: 0,
    joinedAt: '2026-11-01T00:00:00Z',
    createdAt: '2026-11-01T00:00:00Z',
    ...overrides,
  };
}

/** 서버가 준 순서입니다. 즐겨찾기인 회사 동기가 맨 뒤에 있고, 회사 동기만 내가 오늘 올려 열렸습니다. */
const ROOMS = [
  room('r-family', '우리 가족'),
  room('r-college', '대학 친구들'),
  room('r-company', '회사 동기', { isOpen: true, uploadedToday: true, isFavorite: true }),
];

function CurrentPath() {
  return <p>현재 경로: {useLocation().pathname}</p>;
}

function renderPage() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/groups']}>
        <Routes>
          <Route path="/groups" element={<GroupListPage />} />
          <Route path="*" element={<CurrentPath />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('GroupListPage', () => {
  afterEach(() => {
    vi.mocked(servFetchMyRooms).mockReset();
  });

  it('처음에는 전체가 골라져 있고, 즐겨찾기를 맨 위에 두고 나머지는 서버가 준 순서대로 보여 준다', async () => {
    vi.mocked(servFetchMyRooms).mockResolvedValue(ROOMS);
    renderPage();

    const links = await screen.findAllByRole('link');
    expect(links.map((link) => link.textContent)).toEqual([
      expect.stringContaining('회사 동기'),
      expect.stringContaining('우리 가족'),
      expect.stringContaining('대학 친구들'),
    ]);
    expect(screen.getByRole('button', { name: '전체 3' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('열림을 누르면 내가 올려 열린 그룹만 남는다', async () => {
    const user = userEvent.setup();
    vi.mocked(servFetchMyRooms).mockResolvedValue(ROOMS);
    renderPage();

    await user.click(await screen.findByRole('button', { name: '열림 1' }));

    expect(screen.getAllByRole('link').map((link) => link.textContent)).toEqual([
      expect.stringContaining('회사 동기'),
    ]);
  });

  it('잠김을 누르면 내가 아직 안 올린 그룹만 남는다', async () => {
    const user = userEvent.setup();
    vi.mocked(servFetchMyRooms).mockResolvedValue(ROOMS);
    renderPage();

    await user.click(await screen.findByRole('button', { name: '잠김 2' }));

    expect(screen.getAllByRole('link')).toHaveLength(2);
    expect(screen.queryByRole('link', { name: /회사 동기/ })).not.toBeInTheDocument();
  });

  it('그룹 카드를 누르면 그 그룹 상세로 간다', async () => {
    const user = userEvent.setup();
    vi.mocked(servFetchMyRooms).mockResolvedValue(ROOMS);
    renderPage();

    await user.click(await screen.findByRole('link', { name: /우리 가족/ }));

    expect(screen.getByText('현재 경로: /groups/r-family')).toBeInTheDocument();
  });

  it('더하기 버튼을 누르면 그룹 만들기로 간다', async () => {
    const user = userEvent.setup();
    vi.mocked(servFetchMyRooms).mockResolvedValue(ROOMS);
    renderPage();

    await user.click(screen.getByRole('button', { name: '그룹 만들기' }));

    expect(screen.getByText('현재 경로: /groups/new')).toBeInTheDocument();
  });

  it('더하기 버튼을 누르면 만들다 만 그룹의 입력을 비운다', async () => {
    useGroupCreateStore.setState({ name: '우3기', emoji: '🐣', nickname: '셀린' });
    vi.mocked(servFetchMyRooms).mockResolvedValue(ROOMS);
    renderPage();

    await userEvent.click(screen.getByRole('button', { name: '그룹 만들기' }));

    expect(useGroupCreateStore.getState()).toMatchObject({ name: '', emoji: null, nickname: '' });
  });

  it('목록을 읽지 못하면 알리고, 다시 시도하면 그룹을 보여 준다', async () => {
    const user = userEvent.setup();
    vi.mocked(servFetchMyRooms)
      .mockRejectedValueOnce(new ApiError(500, ''))
      .mockResolvedValue(ROOMS);
    renderPage();

    expect(await screen.findByRole('alert')).toHaveTextContent('그룹을 불러오지 못했어요');
    await user.click(screen.getByRole('button', { name: '다시 시도' }));

    expect(await screen.findAllByRole('link')).toHaveLength(3);
  });
});
