import { describe, expect, it } from 'vitest';

import { focusFrame } from './focus-frame';

describe('focusFrame', () => {
  it('펼친 카드면 시안(402×874)과 같은 자리를 채운다', () => {
    expect(focusFrame({ wordBottom: 222, isFolded: false, sheetTop: 627 })).toEqual({
      top: 286,
      bottom: 619,
    });
  });

  it('접힌 칩이면 칩 바로 아래부터 채운다', () => {
    expect(focusFrame({ wordBottom: 150, isFolded: true, sheetTop: 627 }).top).toBe(158);
  });

  it('짧은 화면이라 사진이 1배보다 작아지면 펼친 카드 바로 아래부터 채운다', () => {
    expect(focusFrame({ wordBottom: 194, isFolded: false, sheetTop: 420 }).top).toBe(202);
  });
});
