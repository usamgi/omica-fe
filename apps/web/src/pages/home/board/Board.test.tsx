import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { BoardPhoto } from '@/pages/home/home-types';
import { ReactionLayer } from '@/pages/home/reaction';

import { Board } from './Board';
import { MAX_FRIEND_PHOTOS } from './board-layout';

vi.mock('@/pages/home/reaction', () => ({ ReactionLayer: vi.fn(() => null) }));

const photo = (id: number): BoardPhoto => ({
  id: `p${id}`,
  authorName: `친구${id}`,
  photoUrl: `p${id}.jpg`,
  isOpen: true,
});

/** 올린 순서대로 1번부터 `last`번까지. 화면이 받는 순서는 최근 순입니다. */
const photosUntil = (last: number) =>
  Array.from({ length: last }, (_, index) => photo(last - index));

function boardWith(
  friendPhotos: BoardPhoto[],
  departingIds = new Set<string>(),
  myPhoto: BoardPhoto | null = null,
) {
  return (
    <Board
      board={{ myPhoto, friendPhotos, friendCount: friendPhotos.length }}
      departingIds={departingIds}
      onShoot={vi.fn()}
      onOpenPhoto={vi.fn()}
      onOpenLockedPhoto={vi.fn()}
      onInvite={vi.fn()}
      shotCount={0}
      isReactionPaused={false}
    />
  );
}

/** 내 칸에서 떨어진 거리 */
function placeOf(id: number) {
  const cell = screen
    .getByRole('button', { name: new RegExp(`친구${id}(?!\\d)`) })
    .closest<HTMLElement>('[data-intro-cell]');

  return [Number(cell?.dataset.dx), Number(cell?.dataset.dy)];
}

describe('Board 친구 사진 자리', () => {
  it.each([
    ['초대 칸이 사라지는 5번째', 5, [0, -208]],
    ['6번째', 6, [-158, -104]],
    ['새 고리를 여는 7번째', 7, [316, 0]],
    ['8번째', 8, [316, 208]],
  ])('%s 사진이 오면 다음 빈 칸에 놓이고 있던 사진은 그대로다', (_label, count, place) => {
    const { rerender } = render(boardWith(photosUntil(count - 1)));
    const existing = Array.from({ length: count - 1 }, (_, index) => index + 1);
    const before = existing.map(placeOf);

    rerender(boardWith(photosUntil(count)));

    expect(placeOf(count)).toEqual(place);
    expect(existing.map(placeOf)).toEqual(before);
  });

  it('사진을 지우면 그 뒤에 온 사진만 한 칸씩 당겨진다', () => {
    const photos = photosUntil(8);
    const { rerender } = render(boardWith(photos));
    const [first, second, third, fourth] = [1, 2, 3, 4].map(placeOf);

    rerender(boardWith(photos.filter(({ id }) => id !== 'p3')));

    expect([1, 2, 4].map(placeOf)).toEqual([first, second, third]);
    expect(placeOf(5)).toEqual(fourth);
  });

  it('사라지는 중인 사진은 누를 수 없고 나머지 자리는 그대로다', () => {
    const { rerender } = render(boardWith(photosUntil(4)));
    const before = [1, 2, 4].map(placeOf);

    rerender(boardWith(photosUntil(4), new Set(['p3'])));

    expect(screen.getByRole('button', { name: /친구3/ }).closest('[inert]')).not.toBeNull();
    expect([1, 2, 4].map(placeOf)).toEqual(before);
  });

  it('60장이 넘으면 가장 오래된 사진이 빠지고 나머지가 당겨진다', () => {
    const { rerender } = render(boardWith(photosUntil(MAX_FRIEND_PHOTOS)));
    expect(placeOf(1)).toEqual([-158, 104]);

    rerender(boardWith(photosUntil(MAX_FRIEND_PHOTOS + 1)));

    expect(placeOf(2)).toEqual([-158, 104]);
    expect(screen.queryByRole('button', { name: /친구1(?!\d)/ })).toBeNull();
  });
});

describe('Board가 반응 층에 넘기는 카드', () => {
  it('친구 사진은 최근 순이고, 내 사진은 맨 뒤이고, 사라지는 중인 사진은 빠진다', () => {
    render(boardWith(photosUntil(4), new Set(['p3']), { ...photo(0), id: 'me' }));

    const cards = vi.mocked(ReactionLayer).mock.lastCall?.[0].cards;

    expect(cards?.map((card) => card.photo.id)).toEqual(['p4', 'p2', 'p1', 'me']);
  });
});
