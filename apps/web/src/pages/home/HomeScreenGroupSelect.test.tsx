import { QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createQueryClient } from '@/shared/api/query-client';

import type { BoardPhoto, PhotoGroup } from './home-types';
import { HomeScreen } from './HomeScreen';

const GROUPS: PhotoGroup[] = ['r-1', 'r-2'].map((id) => ({
  id,
  name: `그룹 ${id}`,
  emoji: '🏠',
  isLocked: false,
  commentCount: 0,
  reactionCount: 0,
}));

/** 주소에 한글이 들어가면 바뀌어 보여서 id는 영문으로 둡니다. */
function friend(id: string, authorName: string, rest: Partial<BoardPhoto> = {}): BoardPhoto {
  return { id, authorName, photoUrl: '/p.jpg', isOpen: true, groupId: 'r-1', ...rest };
}

const two = { groupCount: 2, groups: GROUPS };
const popGroup = vi.hoisted(() => ({ current: undefined as string | undefined }));

vi.mock('./intro', () => ({ useIntro: () => undefined, willPlayIntro: () => false }));
vi.mock('./reaction', async () => {
  const { useImperativeHandle } = await import('react');

  return {
    ReactionLayer: ({ ref }: { ref: React.Ref<object> }) => {
      useImperativeHandle(ref, () => ({ groupOf: () => popGroup.current }));

      return null;
    },
  };
});

function Address() {
  return <p>주소 {useLocation().pathname}</p>;
}

function renderHome(friendPhotos: BoardPhoto[], myPhoto: BoardPhoto | null = null) {
  const queryClient = createQueryClient();
  const screenOf = (photos: BoardPhoto[]) => (
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/home']}>
        <HomeScreen
          board={{ myPhoto, friendPhotos: photos, friendCount: 2, missionDate: '2026-12-24' }}
          mission={{ word: '하늘' }}
          hasNewNotification={false}
        />
        <Address />
      </MemoryRouter>
    </QueryClientProvider>
  );
  const { rerender } = render(screenOf(friendPhotos));

  return { change: (photos: BoardPhoto[]) => rerender(screenOf(photos)) };
}

const press = (name: string) => userEvent.click(screen.getByRole('button', { name }));
const findSheet = () =>
  waitFor(() =>
    expect(screen.getByRole('dialog', { name: '어느 그룹에서 볼까요?' })).toHaveFocus(),
  );

const boardTransform = () =>
  document.querySelector<HTMLElement>('[data-intro="board"] > div')?.style.transform;

beforeEach(() => {
  popGroup.current = undefined;
  vi.stubGlobal('CSS', { escape: (value: string) => value });
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(402);
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(874);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('홈에서 사진을 눌렀을 때', () => {
  it('그룹이 하나면 고르지 않고 바로 상세로 간다', async () => {
    renderHome([friend('p-1', '유진', { groupCount: 1 })]);

    await press('유진의 사진');

    expect(screen.getByText('주소 /groups/r-1/photos/2026-12-24/p-1')).toBeInTheDocument();
  });

  it.each([
    ['열린', true, '유진의 사진'],
    ['가려진', false, '유진의 가려진 사진'],
  ])('그룹이 둘 이상인 %s 사진이면 고른 그룹의 상세로 간다', async (_label, isOpen, name) => {
    renderHome([friend('p-1', '유진', { ...two, isOpen })]);

    await press(name);
    await findSheet();
    expect(screen.getByText('주소 /home')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /그룹 r-2/ }));

    expect(screen.getByText('주소 /groups/r-2/photos/2026-12-24/p-1')).toBeInTheDocument();
  });

  it('반응이 떠 있는 사진이면 그룹이 둘이어도 고르지 않고 그 반응의 그룹으로 간다', async () => {
    popGroup.current = 'r-9';
    renderHome([friend('p-1', '유진', two)]);

    await press('유진의 사진');

    expect(screen.getByText('주소 /groups/r-9/photos/2026-12-24/p-1')).toBeInTheDocument();
  });

  it('내 사진도 그룹이 둘 이상이면 고른 그룹의 상세로 간다', async () => {
    renderHome([], friend('me', '나', two));

    await press('내 사진');
    await findSheet();
    expect(screen.queryByRole('button', { name: /그룹 추가/ })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /그룹 r-2/ }));

    expect(screen.getByText('주소 /groups/r-2/photos/2026-12-24/me')).toBeInTheDocument();
  });

  it('내 사진이 모든 그룹에 올라가 있고 그룹이 하나면 바로 상세로 간다', async () => {
    renderHome([], friend('me', '나', { groupCount: 1, canAddGroup: false }));

    await press('내 사진');

    expect(screen.getByText('주소 /groups/r-1/photos/2026-12-24/me')).toBeInTheDocument();
  });

  it('더 올릴 그룹이 있는 내 사진은 그룹이 하나여도 창을 띄우고, 반응이 떠 있으면 그 그룹으로 바로 간다', async () => {
    const mine = { groupCount: 1, canAddGroup: true, groups: GROUPS.slice(0, 1) };
    renderHome([], friend('me', '나', mine));

    await press('내 사진');
    await findSheet();
    expect(screen.getByRole('button', { name: /그룹 추가/ })).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

    popGroup.current = 'r-9';
    await press('내 사진');
    expect(screen.getByText('주소 /groups/r-9/photos/2026-12-24/me')).toBeInTheDocument();
  });

  it('키운 사진은 키워드 카드와 선택창 사이를 채운다', async () => {
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: HTMLElement,
    ) {
      if (this.dataset.intro === 'word-card') return new DOMRect(16, 110, 370, 112);
      if (this.getAttribute('role') === 'dialog') return new DOMRect(16, 778, 370, 72);

      return new DOMRect();
    });
    renderHome([friend('p-1', '유진', two)]);

    await press('유진의 사진');

    expect(boardTransform()).toContain('scale(1.665)');
  });

  it('사진이 커지는 중에 닫아도 보드가 보던 자리로 돌아온다', async () => {
    renderHome([friend('p-1', '유진', two)]);
    const before = boardTransform();

    await press('유진의 사진');
    expect(boardTransform()).not.toBe(before);
    await userEvent.keyboard('{Escape}');

    expect(screen.queryByText('어느 그룹에서 볼까요?')).not.toBeInTheDocument();
    expect(boardTransform()).toBe(before);
  });

  it('고르는 사이 친구가 그 사진을 지우면 창이 사라지고 보드가 보던 자리로 돌아온다', async () => {
    const { change } = renderHome([friend('p-1', '유진', two), friend('p-2', '상은', two)]);
    const before = boardTransform();
    await press('유진의 사진');
    await findSheet();
    expect(boardTransform()).not.toBe(before);

    act(() => change([friend('p-2', '상은', two)]));

    expect(screen.queryByRole('dialog', { name: '어느 그룹에서 볼까요?' })).not.toBeInTheDocument();
    expect(boardTransform()).toBe(before);
  });
});
