import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useHomeBoard } from '@/services/home/use-home-board';
import { useDeleteRoomPhoto } from '@/services/photos/use-delete-room-photo';
import { createQueryClient } from '@/shared/api/query-client';
import { toKstDayKey } from '@/shared/lib/date';
import { useTodayShotStore } from '@/shared/stores/today-shot';

import { toHomeBoard } from './home-board-mapper';
import { HomeScreen } from './HomeScreen';

const server = vi.hoisted(() => ({ sharedRoomIds: [] as string[], fetchBoard: vi.fn() }));

vi.mock('./intro', () => ({ useIntro: () => undefined, willPlayIntro: () => false }));
vi.mock('@/services/home/home-services', () => ({ servFetchHomeBoard: server.fetchBoard }));
vi.mock('@/services/photos/photo-services', () => ({
  servDeleteRoomPhoto: (roomId: string) => {
    server.sharedRoomIds = server.sharedRoomIds.filter((id) => id !== roomId);

    return Promise.resolve();
  },
}));

function Home() {
  const { data } = useHomeBoard(toHomeBoard);

  return data ? <HomeScreen board={data} mission={null} hasNewNotification={false} /> : null;
}

/** 사진 상세를 대신해 r-1에서만 내 사진을 지웁니다. */
function Detail() {
  const { mutate, isSuccess } = useDeleteRoomPhoto();

  return (
    <button type="button" onClick={() => mutate({ roomId: 'r-1', photoId: 'p-me' })}>
      {isSuccess ? '지움' : '지우기'}
    </button>
  );
}

function Screens() {
  const [isHome, setIsHome] = useState(true);

  return (
    <>
      <button type="button" onClick={() => setIsHome(!isHome)}>
        화면 바꾸기
      </button>
      {isHome ? <Home /> : <Detail />}
    </>
  );
}

const press = (name: string) => userEvent.click(screen.getByRole('button', { name }));
const myPhotoUrl = () =>
  screen.queryByRole('button', { name: '내 사진' })?.querySelector('img')?.src;

async function sendThenDelete(roomIds: string[]) {
  server.sharedRoomIds = roomIds;
  useTodayShotStore.getState().send(new Blob(['photo']), '', roomIds, Date.now());
  render(
    <QueryClientProvider client={createQueryClient()}>
      <MemoryRouter>
        <Screens />
      </MemoryRouter>
    </QueryClientProvider>,
  );
  await waitFor(() => expect(myPhotoUrl()).toBe('blob:sent'));

  await press('화면 바꾸기');
  await press('지우기');
  await screen.findByRole('button', { name: '지움' });
  await press('화면 바꾸기');
}

beforeEach(() => {
  URL.createObjectURL = () => 'blob:sent';
  URL.revokeObjectURL = () => undefined;
  useTodayShotStore.setState(useTodayShotStore.getInitialState());
  server.fetchBoard.mockImplementation(() =>
    Promise.resolve({
      missionDate: toKstDayKey(Date.now()),
      word: '눈사람',
      friendCount: 0,
      friendPhotos: [],
      myPhoto:
        server.sharedRoomIds.length === 0
          ? null
          : {
              photoId: 'p-me',
              thumbnailUrl: 'https://img.test/me.jpg',
              rooms: server.sharedRoomIds.map((roomId) => ({ roomId, shared: true })),
            },
    }),
  );
});

describe('방금 보낸 내 사진을 지우고 홈으로 돌아왔을 때', () => {
  it('올린 그룹이 더 없으면 내 칸에서 사라진다', async () => {
    await sendThenDelete(['r-1']);

    await waitFor(() => expect(myPhotoUrl()).toBeUndefined());
    expect(screen.getByRole('button', { name: /촬영하기/ })).toBeInTheDocument();
  });

  it('다른 그룹에 남아 있으면 서버의 사진으로 계속 보인다', async () => {
    await sendThenDelete(['r-1', 'r-2']);

    await waitFor(() => expect(myPhotoUrl()).toBe('https://img.test/me.jpg'));
  });
});
