import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { BoardPhoto } from '@/pages/home/home-types';
import type { PhotoRoomResponse } from '@/services/photos/photo-types';
import { ApiError } from '@/shared/api/api-fetch';
import { useToastStore } from '@/shared/ui/toast/toast-store';

import { GroupSelect } from './GroupSelect';

const roomsState = vi.hoisted(() => ({
  rooms: undefined as PhotoRoomResponse[] | undefined,
  error: null as Error | null,
}));

vi.mock('@/services/photos/use-photo-rooms', () => ({
  usePhotoRooms: (_photoId: string, select: (rooms: PhotoRoomResponse[]) => unknown) => ({
    data: roomsState.rooms && select(roomsState.rooms),
    error: roomsState.error,
  }),
}));

const PHOTO: BoardPhoto = {
  id: 'p-1',
  authorName: '유진',
  photoUrl: 'https://img.test/1.jpg',
  isOpen: true,
  groupId: 'r-1',
  groupCount: 2,
};
const ROOMS: PhotoRoomResponse[] = [
  {
    roomId: 'r-1',
    roomPhotoId: 1,
    name: '우리 가족',
    emoji: '🏠',
    isOpen: true,
    reactionCount: 3,
    commentCount: 1,
  },
  {
    roomId: 'r-2',
    roomPhotoId: 2,
    name: '회사 동기',
    emoji: '💡',
    isOpen: false,
    reactionCount: 0,
    commentCount: 2,
  },
];

function renderSelect() {
  const handlers = {
    onZoomIn: vi.fn(),
    onZoomOut: vi.fn(),
    onSelect: vi.fn(),
    onClosed: vi.fn(),
  };
  render(<GroupSelect photo={PHOTO} {...handlers} />);

  return handlers;
}

/** 사진이 커지는 동안 선택창은 숨어 있다가, 다 열리면 포커스를 받습니다. */
const waitForOpen = () =>
  waitFor(() =>
    expect(screen.getByRole('dialog', { name: '어느 그룹에서 볼까요?' })).toHaveFocus(),
  );

afterEach(() => {
  roomsState.rooms = undefined;
  roomsState.error = null;
  useToastStore.setState({ message: '' });
});

describe('GroupSelect', () => {
  it('사진을 키우고 그룹마다 이름과 댓글, 반응 수를 서버 순서로 보여 주며, 공유하지 않은 그룹에만 잠김을 붙인다', async () => {
    roomsState.rooms = ROOMS;
    const { onZoomIn } = renderSelect();

    await waitForOpen();
    const options = screen.getAllByRole('button', { name: /댓글/ });

    expect(onZoomIn).toHaveBeenCalled();
    expect(options.map((option) => option.textContent)).toEqual([
      '🏠우리 가족댓글 1 · 반응 3',
      '💡회사 동기댓글 2 · 반응 0잠김',
    ]);
  });

  it('그룹을 누르면 그 그룹으로 알린다', async () => {
    roomsState.rooms = ROOMS;
    const { onSelect } = renderSelect();

    await waitForOpen();
    await userEvent.click(screen.getByRole('button', { name: /회사 동기/ }));

    expect(onSelect).toHaveBeenCalledExactlyOnceWith('r-2');
  });

  it.each([
    [
      '판을 누르면',
      () => userEvent.click(screen.getByRole('button', { name: '그룹 고르기 닫기' })),
    ],
    ['Esc를 누르면', () => userEvent.keyboard('{Escape}')],
  ])('%s 사진을 되돌리며 닫힌다', async (_label, close) => {
    roomsState.rooms = ROOMS;
    const { onZoomOut, onClosed } = renderSelect();
    await waitForOpen();

    await close();

    expect(onZoomOut).toHaveBeenCalled();
    await waitFor(() => expect(onClosed).toHaveBeenCalledOnce());
  });

  it('그룹을 읽지 못하면 이유를 알리고 닫힌다', async () => {
    roomsState.error = new ApiError(404, '삭제된 사진이에요', { code: 'PHOTO_DELETED' });
    const { onClosed } = renderSelect();

    await waitFor(() => expect(onClosed).toHaveBeenCalled());

    expect(useToastStore.getState().message).toBe('삭제된 사진이에요');
  });

  it('보여 줄 그룹이 있으면 다시 읽기가 실패해도 닫지 않는다', async () => {
    roomsState.rooms = ROOMS;
    roomsState.error = new ApiError(500, '서버 오류');
    const { onClosed } = renderSelect();

    await waitForOpen();

    expect(screen.getByRole('button', { name: /우리 가족/ })).toBeInTheDocument();
    expect(useToastStore.getState().message).toBe('');
    expect(onClosed).not.toHaveBeenCalled();
  });
});
