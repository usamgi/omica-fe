import { describe, expect, it } from 'vitest';

import { canSaveNickname, countNickname, isNicknameFull, limitNickname } from './nickname-rules';

describe('limitNickname', () => {
  it('빈칸을 포함해 8자까지는 그대로 둔다', () => {
    expect(limitNickname('오늘 미션 짱')).toBe('오늘 미션 짱');
  });

  it('8자를 넘으면 앞 8자만 남긴다', () => {
    expect(limitNickname('가나다라마바사아자차')).toBe('가나다라마바사아');
  });

  it('이모지도 한 글자로 세어 자른다', () => {
    expect(limitNickname('😀😀😀😀😀😀😀😀😀')).toBe('😀😀😀😀😀😀😀😀');
  });
});

describe('countNickname', () => {
  it('빈칸과 이모지를 한 글자씩 센다', () => {
    expect(countNickname('유진 😀')).toBe(4);
  });

  it('빈 문자열은 0자다', () => {
    expect(countNickname('')).toBe(0);
  });
});

describe('isNicknameFull', () => {
  it('8자면 다 찼다', () => {
    expect(isNicknameFull('가나다라 바사아')).toBe(true);
  });

  it('7자면 아직 덜 찼다', () => {
    expect(isNicknameFull('가나다라마바사')).toBe(false);
  });
});

describe('canSaveNickname', () => {
  it('바뀐 닉네임은 저장할 수 있다', () => {
    expect(canSaveNickname('하람', '유진')).toBe(true);
  });

  it.each(['', '   '])('비었거나 빈칸뿐이면(%j) 저장할 수 없다', (value) => {
    expect(canSaveNickname(value, '유진')).toBe(false);
  });

  it('지금 닉네임과 같으면 저장할 수 없다', () => {
    expect(canSaveNickname('유진', '유진')).toBe(false);
  });
});
