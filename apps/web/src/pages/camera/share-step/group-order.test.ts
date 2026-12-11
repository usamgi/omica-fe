import { describe, expect, it } from 'vitest';

import { type ShareGroup, splitGroups, topGroupId } from './group-order';

function group(id: string, isFavorite: boolean) {
  return { id, name: id, isFavorite, todayCount: 0 } satisfies ShareGroup;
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

describe('topGroupId', () => {
  it('즐겨찾기의 첫 그룹을 고른다', () => {
    const sections = splitGroups([group('다른', false), group('즐겨찾기', true)]);

    expect(topGroupId(sections)).toBe('즐겨찾기');
  });

  it('즐겨찾기가 없으면 다른 그룹의 첫 그룹을 고른다', () => {
    expect(topGroupId(splitGroups([group('다른', false)]))).toBe('다른');
  });

  it('그룹이 없으면 null이다', () => {
    expect(topGroupId(splitGroups([]))).toBeNull();
  });
});
