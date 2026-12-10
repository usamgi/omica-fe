import { describe, expect, it } from 'vitest';

import { type ShareGroup, splitGroups, topGroupId } from './group-order';

function group(id: string, isFavorite: boolean, myShareCount: number, todayCount: number) {
  return { id, name: id, isFavorite, myShareCount, todayCount } satisfies ShareGroup;
}

describe('splitGroups', () => {
  it('즐겨찾기와 다른 그룹으로 나눈다', () => {
    const { favorites, others } = splitGroups([group('a', false, 1, 1), group('b', true, 1, 1)]);

    expect(favorites.map(({ id }) => id)).toEqual(['b']);
    expect(others.map(({ id }) => id)).toEqual(['a']);
  });

  it('묶음마다 내가 많이 공유한 그룹이 앞이다', () => {
    const { others } = splitGroups([group('적게', false, 1, 9), group('많이', false, 5, 0)]);

    expect(others.map(({ id }) => id)).toEqual(['많이', '적게']);
  });

  it('공유 횟수가 같으면 오늘 올린 인원이 많은 그룹이 앞이다', () => {
    const { favorites } = splitGroups([group('둘', true, 3, 2), group('넷', true, 3, 4)]);

    expect(favorites.map(({ id }) => id)).toEqual(['넷', '둘']);
  });
});

describe('topGroupId', () => {
  it('즐겨찾기의 첫 그룹을 고른다', () => {
    const sections = splitGroups([group('다른', false, 9, 9), group('즐겨찾기', true, 1, 1)]);

    expect(topGroupId(sections)).toBe('즐겨찾기');
  });

  it('즐겨찾기가 없으면 다른 그룹의 첫 그룹을 고른다', () => {
    expect(topGroupId(splitGroups([group('다른', false, 1, 1)]))).toBe('다른');
  });

  it('그룹이 없으면 null이다', () => {
    expect(topGroupId(splitGroups([]))).toBeNull();
  });
});
