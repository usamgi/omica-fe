import { describe, expect, it } from 'vitest';

import { canSaveNickname, isNicknameFull } from './nickname-rules';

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
