import { describe, expect, it } from 'vitest';

import {
  EMOJI_NAMES,
  EMOJI_TABS,
  EMOJIS_BY_TAB,
  fillRecentTab,
  searchEmojis,
} from './emoji-catalog';

describe('EMOJIS_BY_TAB', () => {
  it('최근 탭은 21개, 나머지 탭은 42개씩 있다', () => {
    expect(EMOJIS_BY_TAB.최근).toHaveLength(21);
    for (const tab of EMOJI_TABS.slice(1)) expect(EMOJIS_BY_TAB[tab]).toHaveLength(42);
  });

  it('한 탭 안에 같은 이모티콘이 두 번 들어 있지 않다', () => {
    for (const tab of EMOJI_TABS) {
      expect(new Set(EMOJIS_BY_TAB[tab]).size).toBe(EMOJIS_BY_TAB[tab].length);
    }
  });

  it('모든 이모티콘에 검색 이름이 있다', () => {
    const unnamed = EMOJI_TABS.flatMap((tab) => EMOJIS_BY_TAB[tab]).filter(
      (emoji) => !EMOJI_NAMES[emoji],
    );

    expect(unnamed).toEqual([]);
  });
});

describe('searchEmojis', () => {
  it('이름의 일부만 맞아도 찾는다', () => {
    const result = searchEmojis('하');

    expect(result).toEqual(expect.arrayContaining(['❤️', '☀️', '🌈', '😆', '😂']));
    expect(result).not.toContain('🐶');
  });

  it('같은 이모티콘이 여러 탭에 있어도 한 번만 나온다', () => {
    const result = searchEmojis('사랑');

    expect(result.filter((emoji) => emoji === '😍')).toHaveLength(1);
  });

  it('앞뒤 공백은 무시한다', () => {
    expect(searchEmojis('  고양이 ')).toEqual(['🐱']);
  });

  it('검색어가 비었거나 맞는 이름이 없으면 빈 배열이다', () => {
    expect(searchEmojis('   ')).toEqual([]);
    expect(searchEmojis('뷁')).toEqual([]);
  });
});

describe('fillRecentTab', () => {
  it('최근 쓴 것이 없으면 시안의 최근 탭 그대로다', () => {
    expect(fillRecentTab([])).toEqual(EMOJIS_BY_TAB.최근);
  });

  it('최근 쓴 것을 앞에 두고 남는 자리를 시안의 이모티콘으로 채운다', () => {
    const tab = fillRecentTab(['🐶', '🍔']);

    expect(tab.slice(0, 3)).toEqual(['🐶', '🍔', EMOJIS_BY_TAB.최근[0]]);
    expect(tab).toHaveLength(21);
    expect(tab).not.toContain(EMOJIS_BY_TAB.최근[19]);
  });

  it('최근 쓴 것이 시안에도 있으면 한 번만 앞에 둔다', () => {
    const tab = fillRecentTab(['🥳']);

    expect(tab[0]).toBe('🥳');
    expect(tab.filter((emoji) => emoji === '🥳')).toHaveLength(1);
    expect(tab).toHaveLength(21);
  });

  it('최근 쓴 것이 한 화면을 채우면 시안의 이모티콘은 나오지 않는다', () => {
    const recent = EMOJIS_BY_TAB.동물.slice(0, 21);

    expect(fillRecentTab(recent)).toEqual(recent);
  });
});
