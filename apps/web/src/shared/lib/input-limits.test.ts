import { describe, expect, it } from 'vitest';

import { lengthLimitHint } from './input-limits';

describe('lengthLimitHint', () => {
  it('최대 글자 수를 넣어 빈칸 포함 안내를 만든다', () => {
    expect(lengthLimitHint(8)).toBe('빈칸 포함 8자까지 쓸 수 있어요');
  });
});
