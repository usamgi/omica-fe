import { describe, expect, it } from 'vitest';

import { shootPromptSuffix } from './camera-title';

describe('shootPromptSuffix', () => {
  it('받침이 있는 단어에는 "을"을 붙인다', () => {
    expect(shootPromptSuffix('하늘')).toBe('을 찍어보세요');
  });

  it('받침이 없는 단어에는 "를"을 붙인다', () => {
    expect(shootPromptSuffix('바다')).toBe('를 찍어보세요');
  });

  it('한글로 끝나지 않으면 "을(를)"을 붙인다', () => {
    expect(shootPromptSuffix('CAT')).toBe('을(를) 찍어보세요');
  });
});
