import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { HomeBoard } from './home-types';
import { CARD_LEAVE_MS, useDepartingPhotos } from './use-departing-photos';

const board = (
  ids: string[],
  extra: { missionDate?: string; isOpen?: boolean } = {},
): HomeBoard => ({
  myPhoto: null,
  friendCount: 9,
  missionDate: extra.missionDate ?? '2026-12-23',
  friendPhotos: ids.map((id) => ({
    id,
    authorName: id,
    photoUrl: `${id}.jpg`,
    isOpen: extra.isOpen ?? false,
  })),
});

function renderBoard(first: HomeBoard) {
  const { result, rerender } = renderHook(useDepartingPhotos, { initialProps: first });

  return {
    rerender,
    idsOf: () => result.current.board.friendPhotos.map(({ id }) => id),
    openOf: () => result.current.board.friendPhotos.map(({ isOpen }) => isOpen),
    departing: () => [...result.current.departingIds],
  };
}

const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));

describe('useDepartingPhotos', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('지운 사진을 사라지는 동안 제자리에 남겼다가 뺀다', () => {
    const view = renderBoard(board(['c', 'b', 'a']));

    view.rerender(board(['c', 'a']));
    expect(view.idsOf()).toEqual(['c', 'b', 'a']);
    expect(view.departing()).toEqual(['b']);

    wait(CARD_LEAVE_MS);
    expect(view.idsOf()).toEqual(['c', 'a']);
    expect(view.departing()).toEqual([]);
  });

  it('사라지는 중에 또 지우면 나중 사진도 끝까지 사라진 뒤에 함께 뺀다', () => {
    const view = renderBoard(board(['c', 'b', 'a']));
    view.rerender(board(['c', 'a']));
    wait(CARD_LEAVE_MS - 60);

    view.rerender(board(['c']));
    wait(CARD_LEAVE_MS - 60);
    expect(view.departing()).toEqual(['b', 'a']);

    wait(60);
    expect(view.idsOf()).toEqual(['c']);
  });

  it('사라지는 중에도 남은 사진은 최신 상태로 그린다', () => {
    const view = renderBoard(board(['b', 'a']));
    view.rerender(board(['b']));

    view.rerender(board(['b'], { isOpen: true }));

    expect(view.idsOf()).toEqual(['b', 'a']);
    expect(view.openOf()).toEqual([true, false]);
  });

  it.each([
    ['새 사진이 함께 오면', board(['d', 'b'])],
    ['날짜가 바뀌면', board([], { missionDate: '2026-12-24' })],
  ])('%s 기다리지 않는다', (_label, next) => {
    const view = renderBoard(board(['b', 'a']));

    view.rerender(next);

    expect(view.idsOf()).toEqual(next.friendPhotos.map(({ id }) => id));
    expect(view.departing()).toEqual([]);
  });
});
