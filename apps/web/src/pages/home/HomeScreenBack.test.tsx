import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation, useNavigate } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createQueryClient } from '@/shared/api/query-client';

import type { BoardPhoto, PhotoGroup } from './home-types';
import { HomeScreen } from './HomeScreen';

vi.mock('./intro', () => ({ useIntro: () => undefined, willPlayIntro: () => false }));

const GROUPS: PhotoGroup[] = ['r-1', 'r-2'].map((id) => ({
  id,
  name: `그룹 ${id}`,
  emoji: '🏠',
  isLocked: false,
  commentCount: 0,
  reactionCount: 0,
}));
const PHOTO: BoardPhoto = {
  id: 'p-1',
  authorName: '유진',
  photoUrl: '/p.jpg',
  isOpen: true,
  groupId: 'r-1',
  groupCount: 2,
  groups: GROUPS,
};

/** 휴대폰의 뒤로 가기를 대신하는 버튼과 지금 주소 */
function Phone() {
  const navigate = useNavigate();

  return (
    <>
      <button type="button" onClick={() => void navigate(-1)}>
        휴대폰 뒤로
      </button>
      <p>주소 {useLocation().pathname}</p>
    </>
  );
}

/** 프로필 화면을 보다가 홈에 온 상태로 시작합니다. */
function renderHome() {
  const queryClient = createQueryClient();
  const homeOf = (friendPhotos: BoardPhoto[]) => (
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/profile', '/home']}>
        <HomeOnly friendPhotos={friendPhotos} />
        <Phone />
      </MemoryRouter>
    </QueryClientProvider>
  );
  const { rerender } = render(homeOf([PHOTO]));

  return { removePhoto: () => rerender(homeOf([])) };
}

function HomeOnly({ friendPhotos }: { friendPhotos: BoardPhoto[] }) {
  if (useLocation().pathname !== '/home') return null;

  return (
    <HomeScreen
      board={{ myPhoto: null, friendPhotos, friendCount: 1, missionDate: '2026-12-24' }}
      mission={{ word: '하늘' }}
      hasNewNotification={false}
    />
  );
}

const press = (name: string | RegExp) => userEvent.click(screen.getByRole('button', { name }));
const pressBack = () => press('휴대폰 뒤로');
const addRoomSheet = () => screen.queryByRole('dialog', { name: '그룹 추가' });
const groupSelect = () => screen.queryByRole('dialog', { name: '어느 그룹에서 볼까요?' });
const expectPath = (path: string) =>
  waitFor(() => expect(screen.getByText(`주소 ${path}`)).toBeInTheDocument());

async function openAddRoomSheet() {
  await press(/친구 초대/);
  await waitFor(() => expect(addRoomSheet()).toBeInTheDocument());
}

async function openGroupSelect() {
  await press('유진의 사진');
  await waitFor(() => expect(groupSelect()).toHaveFocus());
}

beforeEach(() => {
  vi.stubGlobal('CSS', { escape: (value: string) => value });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('홈에서 뒤로 가기를 눌렀을 때', () => {
  it.each([
    ['그룹 추가 시트', openAddRoomSheet, addRoomSheet],
    ['그룹 고르기 창', openGroupSelect, groupSelect],
  ])('%s만 닫히고, 한 번 더 누르면 이전 화면으로 간다', async (_label, open, findOverlay) => {
    renderHome();
    await open();

    await pressBack();
    await waitFor(() => expect(findOverlay()).not.toBeInTheDocument());
    await expectPath('/home');

    await pressBack();
    await expectPath('/profile');
  });

  it.each([
    ['그룹 추가 시트', openAddRoomSheet, addRoomSheet],
    ['그룹 고르기 창', openGroupSelect, groupSelect],
  ])('%s에서 Esc를 두 번 눌러도 기록이 한 칸만 줄어 홈에 남는다', async (_label, open, find) => {
    renderHome();
    await open();

    await userEvent.keyboard('{Escape}{Escape}');
    await waitFor(() => expect(find()).not.toBeInTheDocument());
    await expectPath('/home');

    await pressBack();
    await expectPath('/profile');
  });

  it.each([
    ['초대 링크로 참여하기', openAddRoomSheet, /참여하기/, '/groups/join'],
    ['고른 그룹의 상세', openGroupSelect, /그룹 r-2/, '/groups/r-2/photos/2026-12-24/p-1'],
  ])('%s에서 돌아오면 창이 다시 뜨지 않는다', async (_label, open, option, path) => {
    renderHome();
    await open();
    await press(option);
    await expectPath(path);

    await pressBack();

    await expectPath('/home');
    expect(addRoomSheet()).not.toBeInTheDocument();
    expect(groupSelect()).not.toBeInTheDocument();
  });

  it('그룹 고르기 창을 둔 채 알림에 다녀와도 창이 다시 뜨지 않고, 한 번 더 누르면 이전 화면으로 간다', async () => {
    renderHome();
    await openGroupSelect();
    await userEvent.click(screen.getByRole('link', { name: /알림/ }));
    await expectPath('/notifications');

    await pressBack();
    await expectPath('/home');
    expect(groupSelect()).not.toBeInTheDocument();

    await pressBack();
    await expectPath('/profile');
  });

  it('고르는 사이 사진이 지워져 창이 사라지면, 다음 뒤로 가기에 바로 이전 화면으로 간다', async () => {
    const { removePhoto } = renderHome();
    await openGroupSelect();

    removePhoto();
    await waitFor(() => expect(groupSelect()).not.toBeInTheDocument());

    await pressBack();
    await expectPath('/profile');
  });
});
