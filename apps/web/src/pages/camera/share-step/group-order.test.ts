import { describe, expect, it } from 'vitest';

import { sendableIds, type ShareGroup, splitGroups } from './group-order';

function group(id: string, isFavorite: boolean, isSent = false) {
  return { id, name: id, emoji: '🐣', isFavorite, isSent } satisfies ShareGroup;
}

describe('splitGroups', () => {
  it('즐겨찾기와 다른 그룹으로 나눈다', () => {
    const { favorites, others } = splitGroups([group('a', false), group('b', true)]);

    expect(favorites.map(({ id }) => id)).toEqual(['b']);
    expect(others.map(({ id }) => id)).toEqual(['a']);
  });

  it('서버가 준 순서를 묶음 안에서 그대로 둔다', () => {
    const { favorites, others } = splitGroups([
      group('방금 들어온', false),
      group('즐겨찾기 1', true),
      group('많이 공유한', false),
      group('즐겨찾기 2', true),
    ]);

    expect(favorites.map(({ id }) => id)).toEqual(['즐겨찾기 1', '즐겨찾기 2']);
    expect(others.map(({ id }) => id)).toEqual(['방금 들어온', '많이 공유한']);
  });
});

describe('sendableIds', () => {
  it('이미 보낸 그룹을 빼고 즐겨찾기부터 화면에 보이는 순서로 돌려준다', () => {
    const sections = splitGroups([
      group('다른 1', false),
      group('즐겨찾기 1', true, true),
      group('즐겨찾기 2', true),
      group('다른 2', false, true),
    ]);

    expect(sendableIds(sections)).toEqual(['즐겨찾기 2', '다른 1']);
  });
});
