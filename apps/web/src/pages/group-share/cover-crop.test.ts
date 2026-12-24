import { describe, expect, it } from 'vitest';

import { coverCrop } from './cover-crop';

describe('coverCrop', () => {
  it('비율이 같으면 자르지 않는다', () => {
    expect(coverCrop(1200, 1600, 3 / 4)).toEqual({ x: 0, y: 0, width: 1200, height: 1600 });
  });

  it('원본이 더 넓으면 좌우를 똑같이 자른다', () => {
    expect(coverCrop(2000, 1600, 3 / 4)).toEqual({ x: 400, y: 0, width: 1200, height: 1600 });
  });

  it('원본이 더 길면 위아래를 똑같이 자른다', () => {
    expect(coverCrop(1200, 2000, 3 / 4)).toEqual({ x: 0, y: 200, width: 1200, height: 1600 });
  });
});
