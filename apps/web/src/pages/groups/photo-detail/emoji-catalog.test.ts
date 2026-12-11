import { describe, expect, it } from 'vitest';

import { EMOJI_NAMES, EMOJI_TABS, EMOJIS_BY_TAB, searchEmojis } from './emoji-catalog';

describe('EMOJIS_BY_TAB', () => {
  it('탭마다 시안대로 21개씩 있다', () => {
    for (const tab of EMOJI_TABS) expect(EMOJIS_BY_TAB[tab]).toHaveLength(21);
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
