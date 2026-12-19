import { describe, expect, it } from 'vitest';

import { arrivalMessage } from './arrival-message';

describe('arrivalMessage', () => {
  it('받침이 있는 단어에는 "을"을 붙인다', () => {
    expect(arrivalMessage('하람', '하늘', false)).toBe("하람님이 방금 '하늘'을 올렸어요");
  });

  it('받침이 없는 단어에는 "를"을 붙인다', () => {
    expect(arrivalMessage('지수', '바다', false)).toBe("지수님이 방금 '바다'를 올렸어요");
  });

  it('한글로 끝나지 않는 단어에는 "을(를)"을 붙인다', () => {
    expect(arrivalMessage('민지', 'OMICA', false)).toBe("민지님이 방금 'OMICA'을(를) 올렸어요");
  });

  it('내가 아직 찍기 전이면 찍으면 볼 수 있다고 덧붙인다', () => {
    expect(arrivalMessage('하람', '하늘', true)).toBe(
      "하람님이 방금 '하늘'을 올렸어요 · 찍으면 볼 수 있어요",
    );
  });
});
