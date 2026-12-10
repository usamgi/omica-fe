import { describe, expect, it } from 'vitest';

import { countCharacters, limitCharacters } from './text-length';

describe('limitCharacters', () => {
  it('빈칸을 포함해 최대 글자 수까지는 그대로 둔다', () => {
    expect(limitCharacters('오늘 미션 짱', 8)).toBe('오늘 미션 짱');
  });

  it('최대 글자 수를 넘으면 앞부분만 남긴다', () => {
    expect(limitCharacters('가나다라마바사아자차', 8)).toBe('가나다라마바사아');
  });

  it('이모지도 한 글자로 세어 자른다', () => {
    expect(limitCharacters('😀😀😀😀😀😀😀😀😀', 8)).toBe('😀😀😀😀😀😀😀😀');
  });
});

describe('countCharacters', () => {
  it('빈칸과 이모지를 한 글자씩 센다', () => {
    expect(countCharacters('유진 😀')).toBe(4);
  });

  it('빈 문자열은 0자다', () => {
    expect(countCharacters('')).toBe(0);
  });

  it('여러 조각을 붙여 만든 이모지도 한 글자로 센다', () => {
    expect(countCharacters('👍🏻🇰🇷👨‍👩‍👧')).toBe(3);
  });
});
